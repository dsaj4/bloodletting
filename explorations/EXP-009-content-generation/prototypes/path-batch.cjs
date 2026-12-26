'use strict';
// Fresh seeds, one for each unordered 3B triple crossed with both heart marks.
// A mark is consulted only after the item is picked. No shop or later reward is inspected.
const {B,assert,route,build,triplet,normal,elite,plans,standard,round,end,count}=require('./path.cjs');
const intro={first:1,history:'hold',past:plans[57]};
function example(key,n=0,seed=345,opts={}){
  const a=build(key,n,false,{...intro,seed});
  if(key==='original'||key==='stay')a.off='134';
  if(key==='original')a.wear=false;
  if(key==='hunt'||key==='early')Object.assign(a,{off:'34',boss:'blade'});
  return Object.assign(a,opts);
}
function draw(seed){
  const r=new B.Run(seed);
  if(!r.draw(normal,3).includes(1))return;
  r.stock();
  const hand=r.draw(elite,3);
  const n=hand.includes(8)?8:hand.find(a=>B.cards[a].price===16)||
    (hand.includes(11)?11:hand[0]);
  const mark=r.draw([1,2])[0];
  return {seed,hand,n,mark};
}
function collect(){
  const cases=new Map();
  for(let s=20000;s<200000&&cases.size<240;s++){
    const row=draw(s);
    if(!row)continue;
    const key=triplet(row.hand)+'-'+row.mark;
    if(!cases.has(key))cases.set(key,row);
  }
  assert.equal(cases.size,240);return [...cases.values()];
}
function pick({n,mark}){
  if(n===8)return 'hunt';
  if(mark===1||B.cards[n].price===16)return 'three';
  if(n===11)return 'early';
  return 'original';
}
function config(row,key){
  return example(key,row.n,row.seed,['three','oldBase'].includes(key)?{sale:'shop'}:{});
}
function test(row,key,clocks){
  let w=0,z=0,d=0;
  const c=config(row,key);
  for(const clock of clocks){
    const r=route(c,clock);
    assert.deepEqual(r.log['3B'],row.hand);
    assert.equal(r.log.mark[0],row.mark);
    assert.equal(round(r.battles[1].left+r.battles[1].restore),33.1);
    const result=end(r);
    if(result==='zero')z++;
    if(result==='win'||result==='zero')w++;
    if(r.log['6B'])d++;
  }
  return [w,z,d];
}
function batch(){
  const rows=collect(), keys=rows.map(pick),counts=count(keys);
  const out={mixed:[0,0,0],onlyShop:[0,0,0],onlyElite:[0,0,0],samePickSold:[0,0,0],highest:[0,0,0],onlyLate:[0,0,0]};
  let runs=0;
  for(const row of rows){
    const k=pick(row);
    const cashN=row.hand.find(n=>B.cards[n].price===16)||row.n;
    const names={mixed:k,onlyShop:k==='original'?'oldBase':k,onlyElite:['original','early'].includes(k)?'oldBase':k,
      samePickSold:row.mark===1||B.cards[row.n].price===16?'three':'original',
      highest:row.mark===1||B.cards[cashN].price===16?'three':'original',onlyLate:'original'};
    const memo=new Map();
    for(const [label,job] of Object.entries(names)){
      const n=label==='highest'?cashN:row.n,cacheKey=n+'-'+job;
      if(!memo.has(cacheKey)){
        memo.set(cacheKey,test({...row,n},job,plans));runs+=plans.length;
      }
      const v=memo.get(cacheKey);
      for(let i=0;i<3;i++)out[label][i]+=v[i];
    }
  }
  return {last:rows.at(-1).seed,counts,runs,out};
}
if(require.main===module)console.log(JSON.stringify(batch()));
module.exports={intro,example,collect,config,pick,batch};
