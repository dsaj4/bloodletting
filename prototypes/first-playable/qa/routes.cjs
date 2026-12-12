// A single deliberately limited policy. Measures route attrition, not the chance a player wins.
'use strict';
const B=require('../src/cards.js');
require('../src/engine.js');require('../src/run.js');
const assert=require('node:assert/strict');
const paths=[];
function branch(path){
  const next=path.length?B.nodes[path.at(-1)].next:['1A','1B'];
  if(!next.length)paths.push(path);
  for(const id of next)branch([...path,id]);
}
branch([]);
function play(path,ratio) {
  const r=new B.Run(24);
  B.config.recharge=ratio;
  r.arrange();
  for(const [id,x] of [[1,1],[3,5]])assert.ok(r.move({...r.item(id),x,y:1}));
  r.confirm();
  for(const id of path){
    assert.ok(r.enter(id));
    if(r.stage==='prep'){
      r.start();
      const f=r.game;
      for(let i=1;!f.done&&i<=800;i++){
        f.advance(i/10);
        for(const g of f.me.groups)if(!f.done&&B.full(g))f.click(g.id);
      }
      assert.ok(r.settle());r.after();
      if(!r.report.win)break;
      if(r.stage==='loot')r.reward(0);
      if(r.stage==='bonus')r.improve(0);
    }else if(r.stage==='shop'){
      if(!r.item(2).pierce)r.refine(2,'pierce');
      while(r.can(6))assert.ok(r.refine(2,'hit'));
      r.leave();
    }else if(r.stage==='temple'){
      r.replace(0,2);r.confirm();r.leave();
    }else if(r.stage==='rest'){
      if(!r.rest())r.refine(2,'hit');
    }else r.leave();
  }
  const d=n=>Number(n.toFixed(2));
  return {route:path.join('-'),result:r.report.win?'win':r.report.node,battles:r.battles.map(b=>({
    node:b.node,hp:d(b.start),t:d(b.t),heart:d(b.me.heart),damage:d(b.me.damage),left:d(b.left),restore:d(b.restore)
  }))};
}
function sweep(){
  const before=B.config.recharge, results=[];
  try{
    for(const ratio of [.25,.45,.5,.55,.6]){
      const runs=paths.map(p=>play(p,ratio)),counts={};
      for(const d of runs)counts[d.result]=(counts[d.result]||0)+1;
      results.push({ratio,counts,runs});
    }
  }finally{B.config.recharge=before}
  return results;
}
if(require.main===module){
  const results=sweep();
  console.table(results.map(({ratio,counts})=>({ratio,...counts})));
  if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],JSON.stringify(results)+'\n');
}
module.exports={paths,play};
