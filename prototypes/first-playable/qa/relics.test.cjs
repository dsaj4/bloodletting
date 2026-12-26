'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const B=require('../src/cards.js');require('../src/engine.js');
const {build,preview,loadout,enemy,effects,refresh,recipients}=B;
const board=items=>build(loadout(0,0,items));
const at=(s,x,y)=>s.byCell[[x,y]];
const apply=(s,x,y)=>effects(s,at(s,x,y));
const ids=groups=>[...groups].map(g=>g.id).sort((a,b)=>a-b);

test('四向穿空格与圣物。第一炉无创击仍挡住后炉，不斜照或转弯',()=>{
  const s=board([[16,2,3],[15,2,4],[1,2,5],[1,2,1],[2,3,3],[1,5,3],[1,4,1]]);
  const r=s.relics[0];
  assert.equal(r.rays.length,4);
  assert.deepEqual(ids(r.targets),[3,4,5]);
  assert.deepEqual(ids(recipients(r)),[3,4]);
  assert.equal(apply(s,2,5).hit,7);
  assert.equal(apply(s,2,1).hit,7);
  assert.equal(apply(s,3,3).hit,0);
  assert.equal(apply(s,5,3).hit,5);
  assert.equal(apply(s,4,1).hit,5);
  assert.equal(apply(s,2,5).shield,0);
});

test('命中非主格即照整炉。多方向只加一次，两件圣物各自加成',()=>{
  const a=board([[16,4,5],[5,3,3],[2,2,3]]);
  assert.equal(apply(a,2,3).hit,16);
  const s=board([[16,2,2],[2,2,3],[1,3,3],[2,3,2],[16,5,3]]);
  const r=s.relics[0];
  assert.equal(r.rays.filter(ray=>ray.g).length,2);
  assert.equal(r.targets.size,1);
  assert.equal(apply(s,3,3).hit,9);
  assert.equal(apply(s,2,3).shield,14);
  const f=B.fight(loadout(0,0,[[15,1,5],[15,5,5],[6,2,5],[11,4,5]]),loadout(0,0,[]));
  f.advance(6);
  assert.equal(apply(f.me,4,5).shield,35);
  assert.ok(f.click(4));
  assert.equal(f.me.shield,f.me.max/2);
});

test('移动、旋转、合炉与拆开重新计算射线，未照到的炉不获加成',()=>{
  for(const [x,want] of [[5,5],[4,7],[5,5]]){
    const spec=loadout(0,0,[[16,1,4],[2,3,4],[1,x,4]]);
    for(const s of [preview(spec),build(spec)]){
      assert.equal(apply(s,x,4).hit,want);
      assert.equal(recipients(s.relics[0]).length,want===7?1:0);
    }
  }
  for(const r of [0,1]){
    const s=preview(loadout(0,0,[[16,1,3],[5,4,2,r]]));
    assert.equal(apply(s,4,2).hit,r?16:14);
  }
  const stash=board([[16,0,0],[1,2,5]]);
  assert.equal(stash.relics.length,0);
  assert.equal(apply(stash,2,5).hit,5);
});

test('圣物不改变活水流路。洁净件淋血失效，退水后原范围恢复',()=>{
  const spec=[[1,3,3],[2,1,5]];
  const wet=preview(loadout(0,0,[[15,3,5],...spec]));
  const dry=preview(loadout(0,0,[[15,5,5],...spec]));
  assert.deepEqual(wet.flow.paths,dry.flow.paths);
  assert.ok(wet.relics[0].wet);
  assert.equal(apply(wet,1,5).shield,7);
  assert.equal(apply(dry,1,5).shield,9);
  for(const [pool,shield] of [[40,7],[39,9]]){
    dry.pool=pool;refresh(dry);
    assert.equal(apply(dry,1,5).shield,shield);
  }
});

test('巨坝原位，圣徽只增幅血泵，戒律盘只增幅顶刃。敌我使用相同判定',()=>{
  for(const side of [0,1]){
    const s=build(enemy('elite'),side);
    assert.deepEqual(ids(s.relics[0].targets),[3,6]);
    assert.deepEqual(ids(recipients(s.relics[0])),[6]);
    assert.deepEqual(ids(recipients(s.relics[1])),[3]);
    s.pool=8;refresh(s);
    const p=apply(s,1,1);
    assert.deepEqual([p.shield,p.heal],[6,8]);
    assert.equal(apply(s,4,2).shield,31);
    assert.equal(apply(s,4,4).hit,7);
    assert.equal(apply(s,6,1).hit,5);
    s.pool=42;refresh(s);
    assert.equal(apply(s,4,2).shield,31);
    assert.equal(apply(s,4,4).hit,5);
    assert.equal(apply(s,1,1).shield,4);
  }
});

test('巨潮兽原位，双爪与巨炮在范围内，顶刃被挡。点亮与浸没触发缺一不可',()=>{
  const s=build(enemy('boss'),1);
  assert.deepEqual(ids(s.relics[0].targets),[2,4,6]);
  assert.equal(apply(s,1,1).hit,2);
  s.pool=10;refresh(s);
  assert.equal(apply(s,1,1).hit,6);
  assert.equal(apply(s,5,1).hit,6);
  assert.equal(apply(s,2,3).hit,17);
  s.pool=50;refresh(s);
  assert.equal(apply(s,2,3).hit,20);
  assert.equal(apply(s,3,5).hit,5);
  const p=board([[17,1,1],[14,2,1],[2,5,2]]);
  p.pool=20;refresh(p);
  assert.equal(apply(p,2,1).hit,3);
  assert.equal(apply(p,5,2).hit,0);
  p.pool=0;refresh(p);
  assert.equal(apply(p,2,1).hit,0);
});
