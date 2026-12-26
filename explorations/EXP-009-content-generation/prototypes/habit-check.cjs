'use strict';
// Hold back i=65..192 until candidate plans have been recorded.
// The order script can only see current offers and the current board.
const J=require('./habit.cjs');
const {B,assert,ids,all,plans,standard,go,score,stats,compare,seedFor,base,freq,round,sum,tick}=J;
const discover=ids(),verify=ids(65,192);
const makeTimes=(i,floor)=>{
  let s=(0xa911c543^Math.imul(65537,i)^Math.imul(0x5b719,floor))>>>0;
  const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/2**32};
  const gap=[12,18,24,30,36,48,60,72][(i-1)%8],out=[];
  for(let k=1+Math.floor(gap*rand());k<80*B.HZ;k+=Math.round(gap*(.70+.6*rand())))out.push(k/B.HZ);
  return out;
};
const clockCache=new Map();
function clocks(i){
  if(!clockCache.has(i)){
    clockCache.set(i,Object.fromEntries(Object.keys(B.nodes).map(id=>[id,i<=64?plans[i-1]:makeTimes(i,B.nodes[id].floor)])));
  }
  return clockCache.get(i);
}
const run=(i,o={})=>go({...o,clocks:clocks(i),seed:seedFor(i)});
const rows=(list,o)=>list.map(i=>score(run(i,o)));
const lift=(kit,y)=>Object.fromEntries(Object.entries(J.kits[kit]).map(([k,[x]])=>[k,[x,y]]));
function suite(list,kit,rest='heal'){
  const allScores=[],routes=[],worst=[],fit=[];
  for(const [path,p] of all.entries()){
    const a=list.map(i=>{
      const r=run(i,{path,kit,rest}),v=score(r);
      assert(!v.later&&!v.spent&&!Object.keys(r.takes).length);
      if(v.win&&worst.length&&worst[0]<=v.low)return v;
      if(v.win)worst.splice(0,5,v.low,path,i,r.battles.find(b=>round(b.left)===v.low)?.node);
      return v;
    });
    allScores.push(...a);
    if(a.every(v=>v.win))routes.push(path);
    else fit.push([path,freq(a,'stop')]);
  }
  return {kit,rest,paths:routes.length,all:stats(allScores),worst,exceptions:fit};
}
function baseCheck(list){
  const outcome={};
  for(const kit of ['initial','one','blade','shield'])outcome[kit]=stats(rows(list,{kit}));
  const rs=list.map(i=>run(i,{kit:'blade'})),seen=fn=>new Set(rs.map(fn)).size;
  const fields={loot:seen(r=>r.log['1A'].offer.join()),sets:seen(r=>r.log['1A'].offer.slice().sort((a,b)=>a-b).join()),
    fifth:seen(r=>r.log['5B'].offer.join()),marks:seen(r=>r.log['4B'].mark.join()),stocks:seen(r=>r.log['6C'].stock.join())};
  // At a fixed cadence all outcomes and battle inputs are independent of seed
  // for this non-purchasing plan (except non-combat receipts and offers).
  for(const kit of ['initial','one','blade','shield']){
    const ref=go({kit});
    for(const i of list)assert.deepEqual(go({kit,seed:seedFor(i)}).battles,ref.battles);
  }
  return {outcome,fields};
}
if(require.main===module&&process.argv.includes('--cap')){
  for(const kit of ['blade','shield'])console.log(JSON.stringify(suite(verify,kit,'cap')));
}else if(require.main===module){
  const list=process.argv.includes('--verify')?verify:discover;
  console.log(JSON.stringify(baseCheck(list)));
  if(list===verify)for(const kit of ['blade','shield'])console.log(JSON.stringify(suite(list,kit)));
}
module.exports={...J,discover,verify,makeTimes,clocks,run,rows,lift,suite,baseCheck};
