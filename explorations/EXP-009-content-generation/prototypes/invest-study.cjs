'use strict';
// Rebuild the small offline comparison from the real Run. No sampled future offers are injected.
const {assert,plans,firsts,stats,all,route,mini,right,round}=require('./invest.cjs');
const fs=require('node:fs'), path=require('node:path');
const swap={slot:{'6B':'empty'},edits:{'6B':(r,p)=>({...p,3:[4,4]})}};
const bare=(hard,more={})=>({early:0,hard,slot:{'3A':'empty','3B':'empty','6A':'empty','8A':'empty'},endShop:0,...more});
const claim=n=>({rewards:{'3B':n},slot:{'6A':'3B'}});
const dam=[{front:0},{front:2},{},{...claim(8)},{...claim(11)},{slot:{'6A':'empty'}},
  {slot:{'3B':'empty','6A':'empty'}},bare(true)];
const variants=['pass','bench','both','boss','shield','tablet','claw','lift'];
function tide(early,env,k){
  const edit=(s,p)=>{
    if(k==='tablet')delete p[s.acquired.claw];
    if(k==='claw')delete p[s.acquired.relic];
    if(k==='lift')p[3]=[5,5];
    return p;
  };
  const mode=k==='shield'?'pass':variants.indexOf(k)>4?'both':k;
  return right(early,mode,{seed:env==='mark'?({2:9,4:10,8:14})[early]:131,blade:env==='blade',
    ...(k==='shield'?swap:{edits:{'6B':edit,'8A':edit}})});
}
const steps=(hard,cost,last)=>bare(hard,{front:Math.max(cost,0),endShop:cost<0?0:2-cost,last});
const outcome=row=>row.end==='win'?'W':row.end[0];
function pack(o,idx){
  const rows=all(o),caseRow=rows[idx];
  return [rows.map(outcome).join(''),caseRow.steps.map(x=>x.slice(0,4)),caseRow.cash];
}
const score=([s])=>s.split('W').length-1;
function study(){
  const data={};
  for(const n of firsts){
    for(const env of ['plain','blade','mark']){
      data['t'+n+env]=variants.map(k=>pack(tide(n,env,k),16));
    }
    data['s'+n]=Array.from({length:7},(_,endShop)=>pack(right(n,'shop',{endShop}),40));
  }
  for(const hard of [0,1])for(const last of ['rest','hit'])
    data['b'+hard+last]=[-1,0,1,2].map(c=>pack(steps(!!hard,c,last),16));
  data.d=dam.map(o=>pack({early:4,front:'pierce',hard:true,...o},9));
  assert.deepEqual(data.t4plain.map(score),[47,26,64,30,64,64,60,64]);
  assert.deepEqual(data.t2plain.map(score),[63,58,56,58,64,64,9,0]);
  assert.deepEqual(data.t8plain.map(score),[64,64,64,64,64,64,51,61]);
  assert.deepEqual(data.t4mark.slice(0,5).map(score),[64,39,64,39,64]);
  for(const k of ['both','tablet']){
    const b=route(tide(2,'plain',k)).battles[1];
    const events=b.events.filter(e=>!e.side);
    const first=events.find(e=>e.type==='fire'&&e.uid===1);
    assert.deepEqual([round(first.t),round(first.pool),first.hit],k==='both'?[8,0,5]:[8,4,8]);
    assert.equal(events.some(e=>e.type==='relic'&&!e.on&&e.t<=first.t),k==='both');
  }
  assert.deepEqual(data.s4.map(score),[48,53,64,64,64,64,64]);
  assert.deepEqual(data.b0hit.map(score),[0,0,44,64]);
  assert.deepEqual(data.b1hit.map(score),[0,13,13,13]);
  assert.deepEqual(data.d.map(score),[25,29,25,37,52,52,64,64]);
  assert.equal([...data.d[4][0]].filter((v,i)=>v!==data.d[5][0][i]).length,2);
  return data;
}
function pivot(o,delay=0){
  return plans.map((times,i)=>mini(route({...o,times,clocks:delay?
    {'6A':times.filter(t=>t<4||t>=4+delay)}:
    {'3A':plans[(i*11+7)%64],'3B':plans[(i*11+7)%64],
      '6A':plans[(i*19+11)%64],'6B':plans[(i*19+11)%64],'8A':plans[(i*23+5)%64]}})));
}
function checks(){
  const check=o=>stats(all(o));
  for(const n of firsts){
    console.log('shuffle tide',n,variants.map(k=>stats(pivot(tide(n,'plain',k))).win||0));
    console.log('6C without blade',n,check(right(n,'shop',{blade:false,endShop:2})));
    console.log('2A buy fang',n,check({early:n,hard:true,front:r=>{assert(r.buy(0));r.acquired.fang=r.uid},
      slot:{'3B':'fang','6A':'fang','8A':'fang'}}));
    console.log('6C',n,[{endShop:0,slot:{'8A':'empty'}},{endShop:0,rewards:{'5B':8},slot:{'8A':'5B'}},
      {endShop:r=>{assert(r.buy(3));return 'spend'},edits:{'8A':(s,p)=>({...p,[s.uid]:[1,5]})}},
      {endShop:1,last:'hit'}].map(o=>check(right(n,'shop',o))));
    console.log('6B',n,[8,9,11].map(x=>check(right(n,'elite',{rewards:{'6B':x},slot:{'8A':'6B'}}))));
    console.log('6B no blade',n,check(right(n,'elite',{blade:false})));
    console.log('timing normal route',n,[0,1,2].map(front=>check({early:n,front,endShop:2-front,last:'hit'})));
  }
  for(const hard of [false,true]){
    console.log('shuffle spending',hard,[0,1,2].map(c=>stats(pivot(steps(hard,c,'hit')))));
    console.log('delay',hard,[.25,.5,1,2].map(d=>stats(pivot(bare(hard),d))));
    console.log('late +1, early +1',hard,[{endShop:1},{front:1}].map(o=>mini(route(bare(hard,o))).steps[1]));
  }
  const limits=plans.map(times=>[true,false].map(blade=>round(route(right(4,'pass',{times,blade})).receipts[3].hp)));
  console.log('both full at temple',limits.filter(a=>a.every(n=>n===60)).length);
  for(const endShop of [0,1,2,6]){
    const b=route(right(4,'shop',{endShop,times:plans[40]})).report;
    console.log('boss',endShop,b.win,round(b.t),b.events.filter(e=>e.type==='fire').map(e=>[round(e.t),e.side,e.hit]));
  }
}
if(require.main===module){
  if(process.argv.includes('--checks'))checks();
  else{
    const data=JSON.stringify(study());
    if(process.argv.includes('--json'))process.stdout.write(data);
    else{
      const page=fs.readFileSync(path.join(__dirname,'invest.html'),'utf8');
      const sample=page.match(/<script id="cases" type="application\/json">([^<]+)<\/script>/);
      assert(sample);assert.equal(sample[1]===data,true,'offline data differs from Run');
      console.log('Matched',Object.values(JSON.parse(data)).flat().length,'policies x 64 schedules.');
    }
  }
}
module.exports={study,checks,pivot,steps,tide,bare};
