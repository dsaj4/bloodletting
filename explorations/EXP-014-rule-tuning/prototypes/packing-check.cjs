'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const P=require('./packing.js');
const B=require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/run.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
const at=(n,x,y=1,r=0)=>B.piece(4,n,x,x?y:0,r);
function reachWide(n){
  const r=new B.Run(8);
  assert.ok(r.enter('1A')&&r.start());P.play(r.game);
  assert.ok(r.settle()&&r.report.win);r.after();
  assert.deepEqual(r.loot,[3,1,5]);
  assert.ok(r.reward(n)&&r.enter('2B')&&r.leave()&&r.enter('3C')&&r.rest());
  assert.ok(r.enter('4B')&&r.replace(1,1)&&r.confirm()&&r.leave());
  near(r.hero.extra,0);
  return r;
}
function compare(r,node,p){
  assert.ok(r.enter(node));
  const target=P.spec(p,r.node.type);
  near(r.hero.hp,target.hp);
  for(const old of r.hero.items)assert.ok(r.move({...old,x:0,y:0}));
  for(const q of target.items)assert.ok(r.move(q));
  assert.ok(r.start());P.play(r.game);
  // The route carries the engine's unrounded post-fight HP. Ignore only machine rounding.
  const trace=g=>JSON.parse(JSON.stringify(g.events,(_,v)=>typeof v==='number'?+v.toFixed(8):v));
  assert.deepEqual(trace(r.game),trace(P.fight(p,r.node.type)));
  assert.ok(r.settle());r.after();
  return r.game;
}
test('首幕种子 8，首战取锤，狂血客留仓，巨坝再分炉，过亭后进关底',()=>{
  const r=reachWide(5);
  near(compare(r,'5B',at(5,0)).me.hp,25);assert.ok(r.reward(0));
  near(compare(r,'6B',at(5,1)).me.hp,25);assert.ok(r.reward(0)&&r.leave());
  assert.ok(r.enter('7A')&&r.rest());near(compare(r,'8A',at(5,1)).me.hp,28);
  assert.equal(r.stage,'end');
});
test('同一把锤，入仓、贴合、留隙、竖放，主炉容量和浸没线分别变化',()=>{
  const options=[at(5,0),at(5,2),at(5,1),at(5,1,1,1)];
  assert.deepEqual(options.map(p=>P.preview(p).body.byId[1].cap),[16,24,16,16]);
  assert.deepEqual(options.map(p=>P.preview(p).body.byId[4]?.top),[undefined,1,1,2]);
  for(const [i,p] of options.entries()){
    const r=reachWide(5),g=compare(r,'5B',p);
    near(g.me.hp,[25,16,18,25][i]);
    if(i===2){near(g.me.byId[4].v,64/9);near(g.me.byId[4].stat.used,0)}
    const e=reachWide(5);
    compare(e,'5B',at(5,0));assert.ok(e.reward(0));
    const a=compare(e,'6B',p);
    near(a.me.hp,[0,2,25,0][i]);if(!a.win)near(a.foe.hp,13);
    if(i===2)near(a.me.byId[4].stat.used,2);
  }
});
test('首战三份奖励都可获得，血刃从底排移到心口，巨坝战反转',()=>{
  for(const [n,x,y,hp] of [[3,1,1,13],[1,1,1,0],[1,4,4,8],[5,1,1,25]]){
    const r=reachWide(n);
    compare(r,'5B',at(n,0));assert.ok(r.reward(0));
    near(compare(r,'6B',at(n,x,y)).me.hp,hp);
  }
});
test('背包边缘与主炉不能重叠，仓内物品不参战',()=>{
  assert.equal(P.spec(at(5,7,3),'rush'),null);
  assert.equal(P.spec(at(5,3,1),'rush'),null);
  assert.ok(P.spec(at(5,7,3,1),'rush'));
  for(const n of [3,1,5])assert.equal(P.preview(at(n,0)).body.byId[4],undefined);
});
