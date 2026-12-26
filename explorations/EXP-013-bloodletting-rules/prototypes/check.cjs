'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {replay, observe, pour, lure} = require('./scenes.js');
const B = require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/run.js');
const near = (a, b) => assert.ok(Math.abs(a-b) < 1e-6, a + ' ≠ ' + b);
const kit = B.loadout;

test('种子 8，实际领取备用锤，经圣所换宽瓶。两场各自抬高或放低，共四条通关记录', () => {
  for (const rushRow of [1, 2]) for (const bossRow of [1, 2]) {
    const r = new B.Run(8);
    assert.ok(r.enter('1A') && r.start());
    for (const [t, p] of [[6,3],[10,2],[10.25,1],[10.5,3],[12.25,1]]) {
      assert.ok(r.game.advance(t).click(p));
    }
    r.game.advance(30);
    assert.ok(r.settle() && r.report.win);
    near(r.hero.hp,53);
    r.after();
    assert.deepEqual(r.loot, [3,1,5]);
    assert.ok(r.reward(5) && r.enter('2B') && r.leave());
    assert.ok(r.enter('3C') && r.rest() && r.enter('4B'));
    assert.ok(r.replace(1,1) && r.confirm() && r.leave());
    assert.equal(r.hero.extra, 0);
    for (const [node, row] of [['5B', rushRow], ['8A', bossRow]]) {
      assert.ok(r.enter(node));
      near(r.hero.hp,60);
      if (node === '5B') {
        for (const uid of [1,2,3]) assert.ok(r.move({...r.item(uid), x:0, y:0}));
        for (const [uid,x] of [[2,4],[1,6],[3,7]]) assert.ok(r.move({...r.item(uid),x,y:1}));
      }
      assert.ok(r.move({...r.item(4),x:1,y:row}) && r.start());
      const actual = observe(r.game);
      const selected = replay(r.node.type, row);
      near(actual.hp, selected.hp);
      near(actual.t, selected.t);
      assert.deepEqual(actual.events, selected.events);
      assert.ok(r.settle() && r.report.win);
      r.after();
      if (node === '5B') {
        near(r.hero.hp, row===1 ? 51.5 : 58);
        assert.ok(r.reward(0) && r.enter('6C') && r.leave() && r.enter('7A') && r.rest());
      }
    }
    assert.equal(r.stage,'end');
  }
});

test('争水、借水、去掉巨炮倒灌的反事实。保持创击与爪的强灌', () => {
  for (const [name, low, high] of [['rush',18.5,25],['boss',27.5,17],['dry',13.5,17]]) {
    const a = replay(name,1), b = replay(name,2);
    assert.ok(a.win && b.win);
    near(a.hp,low);
    near(b.hp,high);
    const atHit = a.frames.find(x=>x.t===9.5);
    near(atHit.incoming,name==='boss'?10:0);
    near(atHit.pool,name==='boss'?17:7);
    if(name!=='rush') near(a.events.find(e=>e.side && e.type==='fire' && e.t===9.5).hit,17);
    if(name==='dry') near(a.frames.at(-1).incoming,6);
    console.log(name, [a,b].map(s=>[s.t,s.hp.toFixed(2)]));
  }
  for (const dt of [18,24,30,36,42,48,60]) {
    assert.ok(replay('rush',1,dt).hp < replay('rush',2,dt).hp);
    assert.ok(replay('boss',1,dt).hp > replay('boss',2,dt).hp);
  }
  near(B.cards[10].spill, .6);
});

test('空底泵。净回心与水量账分别核算', () => {
  for(const sigil of [false,true]){
    const me = kit(0,0,[[14,3,5],...(sigil?[[15,1,5]]:[])]);
    me.hp=35;
    const g = B.fight(me,B.enemy('boss'));
    for(const t of [3,6]) {
      assert.ok(g.advance(t).click(1));
      near(g.me.hp,35+(sigil?1:-1)*t/3);
      near(g.me.pool,0);
      near(g.me.ledger.heart,2*t);
      near(g.me.ledger.drain,2*t);
    }
  }
});

test('自设守势对手。双方慢心、宽瓶、单圣徽直供泵，敌心上限另加 6', () => {
  const parts = [[14,4,4],[15,1,4]];
  const g = B.fight(kit(2,1,parts),kit(2,1,parts,6));
  for(let i=1;i<=60*B.HZ;i++){
    g.advance(i/B.HZ);
    if(B.full(g.me.groups[0])) g.click(1);
  }
  console.log('60s',g.me.hp,g.foe.hp);
  assert.ok(!g.done && g.foe.hp>0);
  near(g.me.hp,11.52666666667);
  near(g.foe.hp,2);
  g.advance(65);
  near(g.t,60.303030303);
  assert.ok(g.done && g.win);
});

test('骨爪先用活水蓄满，点击前只改变它是否已被巨炮淹顶', () => {
  for(const [t,hit,flood,release] of [[9.4,2,0,4],[9.6,3,3,0]]){
    const g = B.fight(kit(0,0,[[1,3,5],[12,2,1],[5,4,2]]),B.enemy('boss'));
    g.advance(t);
    near(g.me.ledger.pump,0);
    assert.ok(!g.me.byId[2].drawn && g.click(2));
    const event = g.events.find(e=>!e.side && e.type==='fire');
    near(event.hit,hit);
    near(event.flood,flood);
    near(g.me.ledger.release,release);
  }
});

test('六爪铺满为一炉，3×2 区域独立单格容量至多三件', () => {
  let peak=0;
  for(let mask=0;mask<64;mask++){
    const list = [];
    for(let i=0;i<6;i++) if(mask & (1<<i)) list.push([12,1+i%3,1+Math.floor(i/3)]);
    const s = B.build(kit(1,2,list));
    peak = Math.max(peak,s.groups.length);
    if(mask===63) {
      assert.equal(s.groups.length,1);
      near(s.groups[0].cap,24);
      near(s.flow.floor,0);
    }
  }
  assert.equal(peak,3);
});

test('模拟对方开盾。水线变一道，主炉从晚两秒变成早一秒', () => {
  for(const base of [0,6]) for(const raise of [false,true]) {
    const {frames,readyAt} = lure(base, raise);
    near(readyAt,raise ? (base ? 7 : 10) : 8);
    near(frames[0].lower,8);
    near(frames[0].base,base+(raise?4:0));
    assert.equal(frames[0].sub,raise && base===6);
    for(const s of frames) near(s.upper + s.lower + s.base,base+2*s.t);
  }
});

test('一拍纸上模型。两种入口、两档心血、留满及预警内 180 个出手时刻，逐步守恒', () => {
  for(const fromTop of [true,false]) for(const hp of [8,24]){
    for(let i=-1;i<180;i++){
      const release = i<0 ? null : i/120;
      for(let t=0;t<=180;t++){
        const time=t/120, q=pour({fromTop,hp,release,time});
        near(q.upper + 2*q.each + q.base, 10 + time*2 + q.incoming);
        assert.ok(q.upper<=4 && q.each<=4 && q.base>=0);
        if (t===180) {
          near(q.hp, Math.max(0,hp-3-(i<0?7:0)));
          near(q.each, fromTop ? (i<0?4:2) : (i<0?1.5:release));
          near(q.upper, (fromTop || i<0)?4:3-2*release);
          assert.equal(q.clean, fromTop && i<0);
        }
      }
    }
  }
});
