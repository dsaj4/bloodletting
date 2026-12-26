'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const base = '../../../prototypes/first-playable/src/';
const B = require(base+'cards.js');
require(base+'engine.js');
require(base+'run.js');
const T = require('./table.js');
const takes = {
  ordinary: [[2.7,3],[5.1,3],[7.8,3],[8.4,2],[10.2,3],[12.6,3],[13.4,2]],
  single: [[6.1,3],[7.2,2],[8.2,3],[8.5,1],[10.6,3],[11.85,2]],
  double: [[7.2,2],[7.6,3],[8.1,1],[10.4,2]],
  high: [[6.3,2],[9.4,3],[12.4,2]],
  dam: [[10.75,2],[13.9,2],[17.1,2]]
};

const near = (x,y) => assert.ok(Math.abs(x-y)<1e-6, x+' != '+y);
const events = (g,side,type,uid) => g.events.filter(e =>
  e.type===type && e.side===side && (uid == null || e.uid===uid));
const ready = g=>events(g,0,'ready',2).map(e=>e.t);
const sent = (g,side)=>events(g,side,'fire').filter(e=>e.sent!=null).map(e=>e.sent);

function audit(g) {
  assert.ok(!g.pipe?.outside);
  for(const s of [g.me,g.foe]) {
    const L=s.ledger, moved=g.pipe?.sent || [0,0];
    const stored = s.groups.reduce((sum,v)=>sum+v.v,0);
    // Compare both sides separately, including release redirected to the other side.
    near(L.heart + L.injected + moved[1-s.side],
      stored + s.pool + L.spent + L.drain + L.spill + moved[s.side]);
    assert.ok(s.pool>=-1e-8);
  }
}
function play(options,orders,finish=30) {
  const g=T.battle(options);
  const ok=[];
  for(const [t,id] of orders) {
    g.advance(t);
    ok.push(Number(g.click(id)));
    audit(g);
  }
  g.advance(finish);
  audit(g);
  return {g,clicks:ok.join('')};
}
test('首幕三文件与复算输入一致',()=>{
  for(const [file,sha] of Object.entries({
    cards:'47c468735fa17b05a3cd062d65a703342918a91959e0bde7941434e7610c37fc',
    engine:'e035e027d957acfec2d7836f3c6917e1a5c506b0178beae0110b90059f3cc4c3',
    run:'ffe8c378c1b14c30bed908ad8cd721c912fc41a897af377da472fa5751afc709'
  })) assert.equal(createHash('sha256').update(readFileSync(require.resolve(base+file+'.js'))).digest('hex'),sha);
});
function place(r,coords) {
  for (const p of [...r.hero.items]) assert.ok(r.move({...p,x:0,y:0}));
  coords.forEach(([x,y],i)=>assert.ok(r.move({...r.item(i+1),x,y})));
}
function runToGate(){
  const r=new B.Run(4);
  for (const node of ['1A','3A']){
    assert.ok(r.enter(node));
    place(r,[[2,3],[2,1],[3,5]]);
    assert.ok(r.start());
    for(const [time,id] of [[2.7,3],[5.1,3],[7.8,3],[10.2,3],[11.2,2],[12.6,3],[14.4,2]]){
      r.game.advance(time);assert.ok(r.game.click(id));
      if(time===7.8){near(r.game.me.pool,13.8);near(r.game.me.shield,11)}
    }
    assert.ok(r.game.win);audit(r.game);
    if(node==='3A')near(events(r.game,1,'fire').filter(e=>e.t===10).reduce((n,e)=>n+e.blocked,0),10);
    r.settle();r.after();
    if(node==='1A'){
      assert.ok(r.reward(9)); assert.ok(r.enter('2B')); assert.ok(r.leave());
    }else assert.ok(r.reward(0));
  }
  assert.ok(r.enter('4A'));assert.ok(r.replace(1,2)); // bottle axis, narrow vial
  assert.equal(r.hero.bottle,2);assert.equal(r.stage,'arrange');
  assert.ok(r.confirm());assert.ok(r.leave());assert.ok(r.enter('5B'));
  place(r,[[1,5],[1,1],[2,7],[0,0]]);
  assert.equal(r.hero.extra,0);near(r.hero.hp,60);
  assert.deepEqual(r.hero.items,T.layout('rush').items);
  return r;
}
test('从种子 4 走到 5B，旧盾在 3A 的水痕可复现',()=>{
  const r=runToGate();
  assert.deepEqual(r.path,['1A','2B','3A','4A','5B']);
  assert.deepEqual(r.open,['6B','6C']);assert.equal(B.config.recharge,.55);
});
test('两条去路均可达，养血亭能为关底恢复到 60 升',()=>{
  for(const stop of ['6B','6C']){
    const r=runToGate();assert.ok(r.start());T.connect(r.game);
    for(const [time,id] of takes.double){r.game.advance(time);assert.ok(r.game.click(id))}
    assert.ok(r.game.win);r.settle();r.after();r.reward(0);near(r.hero.hp,59.2);
    assert.ok(r.enter(stop));
    if(stop==='6B') {
      place(r,[[1,5],[1,1],[2,7],[3,1]]);
      assert.deepEqual(r.hero.items,T.layout('elite').items);
      assert.ok(r.start());T.connect(r.game);
      for(const [time,id] of takes.dam){r.game.advance(time);assert.ok(r.game.click(id))}
      assert.ok(r.game.win);audit(r.game);near(r.game.me.hp,18);
    } else {
      assert.ok(r.leave());assert.ok(r.enter('7A'));assert.ok(r.rest());assert.ok(r.enter('8A'));
      near(r.hero.hp,60);assert.equal(r.opponent.type,'boss');
    }
  }
});
test('悬停、空敲均不断管，左杯倒空才转交 4 升',()=>{
  const g=T.battle({crossed:true});g.advance(2.5);assert.equal(g.click(2),false);
  assert.ok(g.pipe.open);g.advance(4);
  assert.deepEqual(g.pipe.sent,[0,4]);assert.ok(B.full(g.foe.byId[2]));
  near(g.me.pool,6);near(g.foe.pool,0);near(g.me.hp,47);audit(g);
});
test('原规则两次早盾能护住前两刀，第一锤 8.1 秒',()=>{
  const {g,clicks}=play({},takes.ordinary);assert.equal(clicks,'1111111');
  near(ready(g)[0],8.1);near(g.me.hp,33.2);near(g.t,13.4);
  near(events(g,1,'fire').slice(0,2).reduce((n,e)=>n+e.blocked,0),10);
});
test('接一杯，6.1 秒举盾，7 秒锤满',()=>{
  const {g,clicks}=play({crossed:true},takes.single);assert.equal(clicks,'111111');
  assert.deepEqual(g.pipe.sent,[4,4]);near(g.pipe.closedAt,6.1);
  near(ready(g)[0],7);near(g.me.hp,30.3);near(g.t,11.85);
});
test('接两杯，水下第一锤不回吐，第二锤 10.2 秒满',()=>{
  const {g,clicks}=play({crossed:true},takes.double);assert.equal(clicks,'1111');
  assert.deepEqual(sent(g,1),[4,4]);assert.deepEqual(sent(g,0),[0]);near(g.pipe.closedAt,7.2);
  near(ready(g)[0],7);near(ready(g)[1],10.2);near(g.t,10.4);near(g.me.hp,26.2);
  near(events(g,1,'fire',2)[0].blocked,5);
});
test('仅去掉管子，复用两刀输入首锤空敲',()=>{
  const {g,clicks}=play({},takes.double);assert.equal(clicks,'0111');near(ready(g)[0],10+1/12);
});
test('只换成 32 升入场，等两刀先死，等一刀还有机会',()=>{
  const opts={hp:32,crossed:true};
  const two=play(opts,takes.double).g, one=play(opts,takes.single).g;
  assert.equal(two.win,false);near(two.t,10);near(two.foe.hp,11);
  assert.ok(one.win);near(one.me.hp,2.3);
  near(play({hp:32},takes.ordinary).g.me.hp,5.2);
});
test('4.4 秒提前回礼，锤会在 6.4 秒断吸',()=>{
  const {g,clicks}=play({crossed:true},[[4.4,3],[7.2,2]],7.2);
  assert.equal(clicks,'10');const off=events(g,0,'sub',2).find(e=>!e.on);
  near(off.t,6.4);near(off.pool,0);assert.ok(g.me.byId[2].v<8);
});
test('5B 顶炉落底喂盾或送水唤醒浊罐',()=>{
  for(const crossed of [false,true]){
    const {g,clicks}=play({high:true,crossed},takes.high);
    assert.equal(clicks,crossed?'101':'111');near(g.me.hp,crossed?8.44:17.2);
    near(events(g,1,'sub',4)[0].t,crossed?20/3:10);
  }
});
test('巨坝先排涝 4，再转交 8，护盾仍归精英',()=>{
  const {g,clicks}=play({opponent:'elite',crossed:true,hp:59.2},takes.dam);
  assert.equal(clicks,'111');assert.deepEqual(sent(g,1),[4,8]);assert.deepEqual(sent(g,0),[0]);
  const dam=events(g,1,'fire',4)[0];near(dam.drain,4);near(dam.shield,33);
  near(ready(g)[0],10.5);near(g.t,17.1);near(g.me.hp,18);
  assert.ok(play({opponent:'elite',hp:59.2,high:true},[[6.3,2],[9.4,3],[12.6,2],[18.8,2]]).g.win);
});
test('8A 同输入，双爪提前打在巨炮之前，原有胜局反转',()=>{
  for(const crossed of [false,true]){
    const {g,clicks}=play({opponent:'boss',high:true,crossed},takes.high);
    assert.equal(clicks,crossed?'100':'111');assert.equal(g.win,!crossed);
    near(events(g,1,'fire',4)[0].t,crossed?9.3:11.375);near(events(g,1,'fire',2)[0].t,9.5);
    near(g.t,crossed?12.35:14);near(g.me.hp,crossed?0:10);
  }
});
test('8A 反手接住巨炮的自泄与强灌，双爪没有出手',()=>{
  const {g,clicks}=play({opponent:'boss',crossed:true},[[10.35,2],[10.6,1],[11.8,3],[13.5,2],[14,3]]);
  assert.equal(clicks,'11111');assert.deepEqual(sent(g,1),[12]);near(events(g,1,'fire',2)[0].flood,10);
  for(const id of [4,6])assert.equal(events(g,1,'fire',id).length,0);
  assert.ok(g.win);near(g.t,16.5);near(g.me.hp,10);
});
test('原样重放只改接法，显示第一锤和双爪，养血不超上限',()=>{
  const opts={opponent:'boss',high:true,crossed:true};
  const {g}=play(opts,takes.high);
  assert.match(T.compare(g,opts),/9\.30 秒 → 11\.38 秒/);
  assert.match(T.compare(play({crossed:true},takes.double).g,{}),/7\.00 秒 → 10\.08 秒/);
  near(T.restored(1,'boss'),58);near(T.restored(26.2,'elite'),59.2);near(T.restored(40,'boss'),60);
});
test('36 组阵容与时机，33 组走到结算，3 组越出边界须明示',()=>{
  const outside=[];
  for(const opponent of Object.keys(T.stops))for(const high of [false,true])for(const crossed of [false,true]){
    for(const start of [0,7,25]){
      const g=T.battle({opponent,high,crossed});
      for(let i=1;i<=320&&!g.done;i++){
        g.advance(i/8);
        if(i/8>start)for(const a of g.me.groups)if(B.full(a))g.click(a.id);
        if(g.pipe?.outside){outside.push([opponent,high,crossed,start]);break}
        audit(g);
      }
      assert.ok(g.done||g.pipe?.outside);
    }
  }
  assert.deepEqual(outside,[['elite',true,true,25],['boss',false,true,25],['boss',true,true,25]]);
});
