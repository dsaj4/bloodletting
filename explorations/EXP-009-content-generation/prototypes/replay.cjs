'use strict';
// T-046. All choices in the baseline go through Run. Counterfactual encounters are explicit.
const {B,assert,plans,standard,count,round,play,state}=require('./journey.cjs');
const {paths}=require('../../../prototypes/first-playable/qa/routes.cjs');
const familiar='1A 2B 3C 4B 5C 6B 7A 8A'.split(' ');
const original='1A 2A 3A 4A 5A 6A 7A 8A'.split(' ');
const types=['learned','corners','slow','marked'];
const wins=rows=>rows.filter(x=>x==='win').length;
const slots={base:{1:[1,1],2:[2,4],3:[5,1]},corners:{1:[1,1],2:[2,3],3:[5,1]},
  direct:{1:[1,5],2:[2,3],3:[4,2]},join:{1:[1,1],2:[2,4],3:[4,4]},
  old:{1:[3,5],2:[2,3],3:[4,2]},hold:{1:[3,5],2:[2,3],3:[4,3]}};
function layout(name,r){
  if(slots[name])return structuredClone(slots[name]);
  const slot=structuredClone(slots.base);
  if(name==='tablet'||name==='tide'){
    slot[r.acquired.relic]=[2,1];if(name==='tide')slot[r.acquired.claw]=[3,1];
  }else{
    assert(r.acquired[name],name);slot[r.acquired[name]]=[4,4];
  }
  return slot;
}
function run(o={}){
  const {path=familiar,seed=131,style='learned',times=standard,first=0,blade=false,tide=false}=o;
  const r=new B.Run(seed);r.acquired={};r.log={};
  for(const id of path){
    assert(r.enter(id),id);
    if(r.stage==='prep'){
      if(o.variants?.[id])o.variants[id](r.opponent);
      const def=style==='learned'?(id[0]==='1'?'direct':'base'):'corners';
      let pos=o.kits?.[id]||def;
      if(typeof pos==='function')pos=pos(r);
      const edit=s=>typeof pos==='string'?layout(pos,s):pos;
      play(r,'base',o.clocks?.[id]||times,o.policies?.[id]||'ready',edit);
      if(r.stage==='end')return r;
      r.log[id]=[...r.loot];
      const reward=id[0]==='1'?(typeof first==='function'?first(r):first):(o.reward?.(r)||0);
      assert(r.reward(reward));
      if(reward)r.acquired[id[0]==='1'?'first':id]=r.uid;
      if(r.stage==='bonus')assert(r.improve(0));
    }else if(r.stage==='temple'){
      r.log.mark=r.mark[0];
      const heart=o.heart??(['slow','marked'].includes(style)?2:0);
      if(heart)assert(r.replace(0,heart)&&r.confirm()&&r.leave());
      else assert(r.improve(0));
    }else if(r.stage==='rest'){
      if(o.hits?.includes(id))assert(r.refine(2,'hit'));
      else if(!r.rest())assert(r.improve(0));
    }else if(r.stage==='blade'&&blade){assert(r.pact());r.acquired.blade=r.uid}
    else if(r.stage==='tide'&&tide){assert(r.pact());r.acquired.claw=r.uid-1;r.acquired.relic=r.uid}
    else if(r.stage==='shop'&&o.shop){o.shop(r);assert(r.leave())}
    else assert(r.leave());
  }
  return r;
}
function getSeed(path,marked){
  for(let seed=0;seed<512;seed++){
    // Reproduce only pre-temple RNG draws, including the stock even when nothing is bought.
    const r=new B.Run(seed);
    for(const id of path){
      const type=B.nodes[id].type;
      if(type==='temple'){
        if((r.draw([1,2])[0]===2)===marked)return seed;
        break;
      }
      if(type==='shop')r.stock();
      if(B.enemyInfo[type])r.draw(Array.from({length:type==='elite'?10:12},(_,i)=>i),3);
    }
  }
  assert.fail('missing mark');
}
function options(path,style){
  return {path,style,seed:['slow','marked'].includes(style)?getSeed(path,style==='marked'):131};
}
function cover(){
  assert.equal(paths.length,35);
  return paths.map(path=>[path.join('-'),...types.map(style=>{
    const o=options(path,style);
    const results=plans.map(times=>{
      const r=run({...o,times});
      if(['slow','marked'].includes(style)&&r.log.mark)assert.equal(r.log.mark===2,style==='marked');
      return state(r);
    });
    return [o.seed,wins(results),count(results),results[16]];
  })]);
}
const brief=r=>r.battles.map(b=>[b.node,round(b.start),round(b.left),round(b.t),b.inputs.length,
  b.events.filter(e=>e.side&&e.type==='fire').map(e=>[e.uid,round(e.t)])]);
if(require.main===module){
  const raw=cover();
  if(process.argv.includes('--json'))process.stdout.write(JSON.stringify(raw));
  else for(let j=1;j<=4;j++)console.log(types[j-1],count(raw.map(x=>x[j][1])),count(raw.map(x=>x[j][3])));
}
module.exports={B,assert,plans,standard,count,round,play,state,paths,original,familiar,types,slots,layout,run,options,wins,cover,brief};
