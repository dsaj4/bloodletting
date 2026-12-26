'use strict';
const I=require('./retire.cjs'),R=require('./choice-rival.cjs');
const {assert,lanes,goods,plans,trial,brief,setup,varied,example,many,round,end,count}=I;
const neutral={open:'join',forge:true,take:13,off:'13'};
const sweep={
  sellAll:{...neutral,sell:true},
  save:{...neutral},
  safe:{...neutral,blood:1},
  use:{...neutral,blood:1,mount:'first'},
  perm:{...neutral,sell:true,blood:2,red:1,pierce:true},
  wait:{...neutral,sell:true,wait:true},
  both:{...neutral,pierce:true,blood:1,mount:'first'}
};
function reference(){
  return Object.fromEntries(Object.entries(sweep).map(([id,p])=>[id,lanes.map(lane=>{
    const o=setup(lane,p);
    return [example(o),many(o).end,many(o,true).end];
  })]));
}
function identity(){
  for(const lane of lanes)for(const [source,replacement] of [
    [goods.carry,goods.replacement],[sweep.use,{...sweep.use,sell:true,rebuy:true}]
  ])for(const times of plans){
    const pair=[source,replacement].map(p=>trial({...setup(lane,p,{open:'join'}),times}));
    const [a,b]=pair;
    assert.notEqual(a.acquired.first,b.acquired.first);
    assert.equal(a.item(a.acquired.first).n,9);assert.equal(b.item(b.acquired.first).n,9);
    assert.deepEqual(a.receipts,b.receipts);
    assert.deepEqual(brief(a),brief(b));
    assert.equal(end(a),end(b));
    // The fired furnace has the hammer's ID in both runs. Check effect and time, not cosmetic relic events.
    const fires=r=>r.battles.map(f=>f.events.filter(e=>e.type==='fire').map(e=>
      [e.side,e.uid,e.t,e.hit,e.damage,e.shield,e.blocked]));
    assert.deepEqual(fires(a),fires(b));
  }
}
function controls(){
  const data={};
  for(const [id,k,l] of [
    ['sell','give','rush'],['held','carry','repeat'],['park','anchor','rush'],['mount','anchorOn','repeat']
  ])data[id]=[['direct','first'],['direct','base'],['join','first'],['join','base']].map(
    ([open,early])=>many(setup(l,k,{open,early})).end);
  data.relic=['rush','repeat'].map(lane=>[false,true].map(wet=>{
    const o=setup(lane,lane==='rush'?'dry':'dryOn',{open:'join',wet});
    return [example(o),many(o).end];
  }));
  data.offers=[4,16,38,49].map(seed=>{
    const samples=lanes.map(l=>setup(l,l==='rush'?'anchor':'anchorOn',{seed,open:'join',take:'any'}));
    const r=trial(samples[0]);
    return [seed,r.log['3B'],r.log['5A'].offer,...samples.map(o=>many(o,true).end)];
  });
  data.retake=lanes.map(lane=>{
    const o=setup(lane,{...sweep.sellAll,chase:true}),r=trial(o);
    return [lane,r.log['6B']||r.log['6A']||null,r.acquired,example(o),many(o).end];
  });
  data.later=[];
  for(const sell of [false,true])for(const forge of [false,true]){
    const o={...R.policy(R.tip(true,sell),false,7),hits:forge?['7A']:[]};
    data.later.push([sell,forge,example(o),many(o).end]);
  }
  return data;
}
if(require.main===module){
  if(process.argv.includes('--identity')){identity();console.log('3 lanes x 2 pairs x 64 schedules: receipts and fire events identical')}
  else console.log(JSON.stringify(process.argv.includes('--controls')?controls():reference()));
}
module.exports={sweep,identity,reference,controls};
