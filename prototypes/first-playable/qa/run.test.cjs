'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const B=require('../src/cards.js');
const {paths}=require('./routes.cjs');
const {Run,nodes,cards,config}=B;
function at(id){
  const r=new Run(24);
  // Isolate a node as a fixture. The browser test walks actual edges.
  r.open=[id];assert.ok(r.enter(id));return r;
}
function first(){
  const r=at('1A');
  assert.ok(r.move({...r.item(1),x:1,y:1}));r.start();
  for(const t of [4.1,8.2])r.game.advance(t).click(2);
  r.game.advance(80);assert.ok(r.game.win&&r.settle());return r;
}
test('八层图所有 35 条路径，首尾、必经点、跨层和不可回退',()=>{
  assert.equal(Object.keys(nodes).length,18);
  assert.equal(paths.length,35);assert.equal(new Set(paths.flat()).size,18);
  for(const p of paths){
    assert.equal(p.length,8);assert.equal(p[7],'8A');assert.equal(p[6],'7A');
    assert.equal(nodes[p[3]].type,'temple');
    for(const [i,id] of p.entries())assert.equal(nodes[id].floor,i+1);
  }
  const r=new Run(24);assert.ok(!r.enter('8A'));assert.ok(r.enter('1A'));assert.ok(!r.enter('1B'));
  assert.ok(!r.leave());assert.ok(!r.start()||!r.enter('1A'));
  assert.ok(!r.move({...r.item(1),y:4}));
});
test('单次结算、拒绝重复领奖、放弃、下一战清空、重开与种子重现',()=>{
  const a=first(),b=first(),hp=a.hero.hp;
  assert.equal(hp,Math.min(60,a.report.left+60*config.recharge));
  assert.ok(!a.settle());assert.equal(a.gold,12);
  a.after();b.after();
  assert.equal(new Set(a.loot).size,3);assert.deepEqual(a.loot,b.loot);
  const n=a.loot[1];assert.ok(a.reward(n));assert.ok(!a.reward(n));assert.equal(a.stash.length,1);
  assert.ok(b.reward(0));assert.equal(b.gold,17);assert.ok(!b.reward(0));
  assert.ok(!a.enter('1B'));assert.ok(a.enter('2B'));assert.ok(a.leave());
  assert.ok(a.enter('3A'));assert.ok(a.start());
  const s=a.game.me;assert.equal(s.hp,hp);assert.equal(s.pool+s.shield+s.groups.reduce((a,g)=>a+g.v,0),0);
  assert.equal(a.item(1).x,1);assert.equal(a.stash.length,1);
  assert.deepEqual(new Run(24).hero,B.initial());assert.equal(new Run(24).battles.length,0);
});
test('熔解、撤回边界与超仓整备阻塞',()=>{
  const r=at('1B');for(let i=0;i<6;i++)r.receive(1+i);
  assert.equal(r.over,2);assert.ok(!r.start());assert.ok(!r.recycle(2));
  assert.ok(r.move({...r.item(5),x:1,y:2}));r.undo();assert.equal(r.over,2);
  assert.ok(r.move({...r.item(5),x:1,y:2}));assert.ok(!r.move({...r.item(9),x:5,y:2}));
  assert.ok(r.recycle(4));assert.ok(!r.recycle(4));r.undo();
  assert.equal(r.gold,4);assert.equal(r.stash.length,4);assert.ok(r.start());
});
test('工坊购买、合法附铭、淬炼、改嘴四向、禁忌货位和刷新底线',()=>{
  const r=at('2A');assert.ok(!r.buy(0));assert.ok(!r.refine(2,'hit'));assert.ok(!r.reroll(false));
  r.gold=60;const n=r.shelf[0];assert.ok(r.buy(0));assert.ok(!r.buy(0));
  assert.equal(r.gold,60-cards[n].price);
  assert.ok(r.refine(2,'pierce'));assert.ok(!r.refine(2,'pierce'));
  assert.ok(r.refine(2,'spout'));assert.ok(!r.refine(2,'spout'));assert.ok(r.refine(2,'hit'));
  assert.ok(!r.refine(3,'hit'));assert.ok(r.refine(3,'shield'));
  const g=B.build(r.hero).groups[1];assert.equal(g.pierce,1);assert.equal(g.hit,15);
  let p=r.item(2);
  for(const [w,d] of [[2,1],[1,1],[2,-1],[1,-1]]){
    assert.equal(B.dimensions(p)[0],w);assert.equal(B.direction(p),d);p=B.turn(p);
  }
  r.receive(8);assert.ok(!r.refine(5,'pierce'));
  r.hero.hp=7.99;assert.ok(!r.buy(4));assert.equal(r.hero.hp,7.99);
  r.hero.hp=8;assert.ok(r.buy(4));assert.equal(r.hero.hp,1);
  const shelf=[...r.shelf];assert.ok(!r.reroll(true));assert.deepEqual(r.shelf,shelf);
  assert.ok(r.reroll(false));assert.ok(r.shelf.every(Boolean));
});
test('圣所换心比例向下、强化转移、换瓶退仓保留改造、不可双选',()=>{
  const r=at('4A');assert.ok(!r.replace(0,0));assert.equal(r.gold,0);
  r.hero.hp=5.99;assert.ok(!r.markAgain(0));const orig=r.mark[0];
  r.hero.hp=36;assert.ok(r.markAgain(0));assert.notEqual(r.mark[0],orig);
  assert.ok(r.replace(0,orig));assert.equal(r.hero.max,B.hearts[orig].max);
  assert.equal(r.hero.hp,Math.floor(31*r.hero.max/60));assert.equal(r.gold,8);assert.ok(!r.improve(0));
  const s=at('4B');s.hero.extra=3;s.item(3).shield=2;s.mark[1]=2;
  for(let i=0;i<4;i++)s.receive(7);
  s.replace(1,2);assert.equal(s.hero.extra,1);assert.equal(s.over,1);
  assert.equal(s.item(3).shield,2);assert.equal(s.item(3).x,0);assert.ok(!s.confirm());
  s.recycle(4);assert.ok(s.confirm());assert.equal(B.build(s.hero).maxV,49);
});
test('奇遇支付、无损退出、养血亭三选一与精英强化',()=>{
  const a=at('5C');a.hero.hp=7.8;assert.ok(!a.pact());assert.ok(a.leave());assert.equal(a.hero.hp,7.8);
  const b=at('5C');b.hero.hp=8;assert.ok(b.pact());assert.deepEqual(b.stash.map(p=>p.n),[12,17]);
  const c=at('2B');assert.ok(c.pact());assert.equal(c.stash[0].n,9);
  const d=at('7A');assert.ok(!d.rest());assert.ok(d.improve(0));assert.equal(d.hero.hp,60);assert.equal(d.hero.max,66);
  const e=at('3C');e.hero.hp=20;assert.ok(e.rest());assert.equal(e.hero.hp,44);assert.ok(!e.improve(0));
  const f=at('7A');assert.ok(f.refine(2,'hit'));assert.equal(f.gold,0);assert.equal(f.item(2).hit,1);
  const g=at('3B');g.start();g.game.foe.hp=.01;g.game.advance(.1);g.settle();g.after();
  assert.equal(g.gold,22);assert.ok(g.loot.every(n=>n>=8&&n<=17));g.reward(0);
  assert.ok(g.improve(1));assert.equal(g.hero.extra,1);assert.ok(!g.improve(0));
});
test('不出手败北无领奖，失败报告保存事件顺序',()=>{
  const r=at('1B');r.start();r.game.advance(90);assert.ok(r.settle());
  assert.ok(!r.report.win);assert.equal(r.report.events.at(-1).type,'end');r.after();
  assert.equal(r.stage,'end');assert.ok(!r.reward(0));assert.equal(r.gold,0);
});
