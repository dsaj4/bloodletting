'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {variant}=require('./variants.cjs');
const {generate}=require('./samples.cjs');
const T=require('./trials.cjs');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
function conserve(g){
  for(const s of [g.me,g.foe]){
    const l=s.ledger;
    near(l.heart+l.injected,s.pool+s.groups.reduce((x,f)=>x+f.v,0)+l.spent+l.drain+l.spill);
    assert.ok(s.shield<=s.max*.5+1e-8);
  }
}
test('内存对照和仓库首幕原型逐事件一致，五敌、两阵、三种首手',()=>{
  const original=require('../../../prototypes/first-playable/src/cards.js');
  require('../../../prototypes/first-playable/src/engine.js');
  const control=variant();
  for(const type of T.enemies)for(const top of ['blade','shield'])for(const t of [2,7,8]){
    const a=T.duel(original,type,top,t),b=T.duel(control,type,top,t);
    assert.deepEqual(a.events,b.events);assert.deepEqual(a.inputs,b.inputs);conserve(a);
  }
});
test('从首战到关底，初始三件、种子 8，经真实整备与结算。盾在上',()=>{
  for(const [shield,results] of [['refresh',[32,24,17]],['fixed',[10,24,17]],['layers',[17,24,17]]]){
    const B=variant({shield});
    for(const [i,first] of [2,7,8].entries()){
      const r=T.originalKitRun(B,first),g=r.game;
      assert.deepEqual(r.path,['1A','2B','3C','4B','5B','6C','7A','8A']);
      assert.equal(r.hero.items.length,3);near(r.report.start,60);
      assert.deepEqual(g.events,T.duel(B,'boss','shield',first).events);
      assert.ok(r.report.win);near(g.t,14);near(g.me.hp,results[i]);near(g.me.ledger.absorbed,results[i]-3);
      conserve(g);
    }
  }
});
test('同一杯盾抢在 7 秒，巨潮兽补到 18 L，巨坝却能拦住第一炉',()=>{
  const B=variant({shield:'layers'});
  for(const [type,first,hit,blocked,hp] of [['boss',7,10,0,24],['boss',8,8.25,0,17],
    ['elite',7,11.5,19,8],['elite',8,8.25,0,24.142857]]){
    const g=T.duel(B,type,'shield',first);
    const attack=T.self(g).find(e=>e.hit);
    near(attack.t,hit);near(attack.blocked,blocked);near(attack.hit,19);near(g.me.hp,hp);
    if(type==='boss'&&first===7){
      const x=g.events.find(e=>e.type==='sub'&&!e.side&&e.on);
      near(x.v,10);near(x.pool,18);near(x.t,9.5);
      assert.deepEqual(g.events.filter(e=>e.type==='fire'&&e.side).map(e=>e.blocked),[14,6,1]);
    }
    conserve(g);
  }
});
test('旧盾到期、同秒结算与叠盾上限，按最先到期的份额扣盾',()=>{
  const B=variant({shield:'layers'}),g=B.fight(T.arrangement(B,'shield'),B.enemy('boss'));
  g.advance(2);assert.ok(g.click(3));g.advance(4);assert.ok(g.click(3));
  near(g.me.shield,14);g.advance(5);near(g.me.shield,7);near(g.me.until,7);
  g.advance(7);near(g.me.shield,0);assert.ok(g.click(3));g.advance(9);assert.ok(g.click(3));
  g.advance(9.5);near(g.me.ledger.absorbed,14);near(g.me.shield,0);
  const h=B.fight(T.arrangement(B,'shield'),B.enemy('boss'));
  h.advance(6.5);h.click(3);h.advance(8.5);h.click(3);h.advance(9.5);near(h.me.ledger.absorbed,7);
  const j=B.fight(B.loadout(0,0,[[6,2,5],[6,4,5]]),B.enemy('boss'));
  j.advance(8);assert.ok(j.click(1));near(j.me.shield,30);
  j.advance(9.5);near(j.me.shield,13);near(j.me.layers[0].v,13);
  j.advance(11);near(j.me.shield,0);
  const k=B.fight(T.arrangement(B,'shield'),B.enemy('left'));
  k.advance(2);k.click(3);k.advance(4);k.click(3);
  near(k.me.layers[0].v,2);near(k.me.layers[1].v,7);
  k.advance(5);near(k.me.shield,7);
});
test('五敌 41 个时刻。现行盾的 3 秒起手五战同时达到扫描峰值',()=>{
  for(const shield of T.policies){
    const B=variant({shield});
    const maxima=T.enemies.map(type=>{
      const list=T.scan(B,type,'shield');
      return list.filter(a=>a.hp===Math.max(...list.map(b=>b.hp))).map(a=>a.first);
    });
    const all=maxima[0].filter(t=>maxima.every(xs=>xs.includes(t)));
    assert.deepEqual(all,shield==='refresh'?[3]:[]);
    if(shield==='layers')assert.deepEqual(maxima[4],[2.75,3,3.25,4.75,5,5.25,6.75,7,7.25]);
  }
});
test('七种点击间隔覆盖各起始相位，分层有反例，不把等待写成必胜',()=>{
  for(const shield of ['refresh','layers']){
    const B=variant({shield});
    const totals=[0,0,0];
    for(const period of [18,24,30,36,42,48,60])for(let phase=0;phase<period;phase++){
      const [now,wait]=[2,7].map(first=>T.info(T.duel(B,'boss','shield',first,period,phase)).hp);
      totals[Math.sign(wait-now)+1]++;
    }
    assert.deepEqual(totals,shield==='refresh'?[258,0,0]:[5,49,204]);
  }
});
test('双爪额外延迟会让上刃快攻直接绕过第二波',()=>{
  const a=T.duel(variant({shield:'layers'}),'boss','blade',2);
  const b=T.duel(variant({shield:'layers',clawDelay:1.2}),'boss','blade',2);
  near(a.me.hp,14);near(b.me.hp,26);near(a.t,12);near(b.t,12);
  assert.equal(b.events.filter(e=>e.type==='fire'&&e.side).length,1);
});
test('7A 六种选择，前后各两种摆法，复走 24 次。静养、精修与扩容分开算',()=>{
  const B=variant();
  for(const row of [1,2])for(const [key,low,high] of [
    ['rest',27.5,17],['max',19,8.5],['main',19,10.5],['shield',20,10.5],['spare',19,8.5],['pass',19,8.5]]){
    for(const y of [1,2]){
      const r=T.fourthHammer(B,row,key,y);
      near(r.before,row===1?51.5:58);near(r.max,key==='max'?66:60);
      near(r.start,key==='rest'?60:r.before);
      near(r.hp,(y===1?low:high)+(key!=='rest'&&row===2?6.5:0));
      near(r.t,y===1?11.25:key==='main'?13:14);
    }
  }
});
test('先活水满再被淹。当前判定与只认抽满的解释',()=>{
  for(const wet of ['current','drawn'])for(const t of [9.4,9.6]){
    const g=T.claw(variant({wet}),t),e=T.self(g)[0],blue=wet==='current'&&t===9.6;
    near(g.me.ledger.pump,0);near(e.hit,blue?3:2);near(e.flood,blue?3:0);
    near(g.me.ledger.release,blue?0:4);conserve(g);
  }
});
test('统一实际抽量，区分回心来源。多枚圣徽、零水与小数旧水仍受限',()=>{
  for(const [recovery,amounts] of [['original',[7,8,8]],['pool',[4,5,8]],['strict',[4,5,5]]]){
    const B=variant({recovery});
    for(const [i,v] of [0,2,8].entries()){
      const g=T.pump(B,v),e=T.self(g)[0];
      near(e.healed,amounts[i]);near(e.drain,Math.min(8,v+6));near(e.shield,v?6:5);conserve(g);
    }
    near(T.pump(B,0,1,2).me.hp,recovery==='original'?37:31);
    if(recovery!=='original')for(const old of [0,.5,1,1.999,2,6,8])for(const n of [0,1,2]){
      const g=T.pump(B,old,n),e=T.self(g)[0];conserve(g);
      assert.ok(e.healed<.75*(6+old));if(recovery==='strict')assert.ok(g.me.ledger.heal<=g.me.ledger.heart-1+1e-6);
    }
  }
});
test('二次用水反例，局部小于容量仍可净赚。全场封顶另验',()=>{
  for(const [recovery,gains] of [['original',[16,16]],['pool',[15,15]],['strict',[15,6]]]){
    const B=variant({recovery}),g=T.fang(B);
    assert.deepEqual(T.self(g).map(x=>T.round(x.healed)),gains);
    near(g.me.ledger.heart,22);near(g.me.hp,35-22+gains[0]+gains[1]);conserve(g);
    const h=T.fang(B,false);
    near(h.me.hp,recovery==='strict'?34:41);conserve(h);
  }
});
test('55 秒末阶加压与净耗分开开关，普通量级慢心、极端大池及同时归零',()=>{
  const base=T.slow(variant());near(base.t,60.3030303);
  const extra=T.slow(variant({deadline:true}));near(extra.me.finalBoost,1.16);near(extra.t,59.522613);
  const b=T.slow(variant({recovery:'strict',deadline:true}));near(b.me.finalBoost,0);near(b.t,55.678571);
  assert.ok(base.win&&extra.win&&!b.win);
  for(const deadline of [false,true]){
    const B=variant({deadline}),s=B.loadout(0,0,[],930);
    const g=B.fight(s,s).advance(60);
    assert.equal(g.done,deadline);
    if(deadline)assert.ok(g.tie&&g.t<=60);
    const normal=T.duel(B);assert.ok(!normal.events.some(e=>e.type==='finalBoost'));
  }
});
test('各方案联用，检查双方水账和未超额回心，五敌两阵各三种起手',()=>{
  const B=variant({shield:'layers',recovery:'strict',deadline:true});
  for(const name of T.enemies)for(const top of ['blade','shield'])for(const t of [2,7,8]){
    const g=T.duel(B,name,top,t);
    conserve(g);assert.ok(g.t<=60);
    for(const s of [g.me,g.foe])assert.ok(s.ledger.heal<=Math.max(0,s.ledger.heart-1)+1e-6);
  }
});
test('单一首手在不同敌阵的最大损失，分开测护盾和来流。自设敌人只换心流',()=>{
  for(const [shield,a,b] of [['refresh',0,1.166667],['layers',.5,7]]){
    const B=variant({shield});
    const runs=[...T.enemies,'steady'].map(type=>T.scan(B,type,'shield').map(r=>r.hp));
    const regret=lists=>Math.min(...lists[0].map((_,i)=>Math.max(...lists.map(r=>Math.max(...r)-r[i]))));
    near(regret(runs.slice(0,5)),a);near(regret(runs),b);
    const g=T.duel(B,'steady','shield',3),s=T.self(g).find(e=>e.hit);
    near(s.t,9.5);near(s.blocked,19);near(g.me.hp,0);
    near(T.duel(B,'steady','shield',2).me.hp,26);
    const old=T.self(T.duel(B,'elite','shield',3)).find(e=>e.hit);
    near(old.t,9.5);near(old.blocked,0);
  }
});
test('盾线可由公开入流推算。刚好到线先退盾，过一仿真步才能挡',()=>{
  const B=variant({shield:'layers'});
  for(const tick of [780,781]){
    const g=B.fight(T.arrangement(B,'shield'),B.enemy('boss'));
    g.advance(tick/B.HZ);
    const cannon=g.foe.byId[2],q=g.foe.flow.rates[cannon.id];
    const mark=cannon.cap-q*(3-cannon.delay);
    near(mark,9);
    if(tick===780)near(cannon.v,mark);else assert.ok(cannon.v>mark);
    assert.ok(g.click(3));g.advance(9.5);
    near(g.me.ledger.absorbed,tick===780?0:7);
  }
});
test('阶梯形合炉按低位入射行出水，反向嘴分流，同向贴壁入底',()=>{
  const B=variant();
  const p=B.preview(B.loadout(0,1,[[1,2,4],[1,2,3],[1,2,2],[1,3,2],[1,4,2],[2,1,1],[15,1,3]]));
  const left=p.flow.paths.find(s=>s.col===1&&s.parent===1);
  assert.deepEqual([left.start,left.end,left.to,left.q],[1,1,6,1]);
  assert.ok(!p.flow.wet.has(7));
  const opposed=B.preview(B.loadout(0,0,[[3,3,5],[3,4,5,1]]));
  assert.deepEqual(opposed.flow.paths.slice(1).map(x=>[x.col,x.q]),[[2,1],[5,1]]);
  const wall=B.preview(B.loadout(0,0,[[3,3,5],[3,4,5],[3,5,5]]));
  assert.deepEqual(wall.flow.paths.slice(1).map(x=>[x.col,x.q]),[[6,2]]);
  near(wall.flow.floor,2);
});
test('精确支付、换心、超仓与开战前收口',()=>{
  const B=variant(),r=new B.Run(8);
  r.hero.hp=4.2;assert.equal(r.pay(4,true),false);near(r.hero.hp,4.2);
  r.hero.hp=5;assert.equal(r.pay(4,true),true);near(r.hero.hp,1);
  assert.ok(r.enter('1A'));r.hero.hp=35;near(r.replacePlan(0,1).hp,31);
  for(let i=0;i<=B.config.stock;i++)r.receive(1);
  near(r.over,1);assert.equal(r.start(),false);
  assert.ok(r.move({...r.item(4),x:1,y:1}));near(r.over,0);assert.ok(r.start());
});
test('离线页的 1,476 个结果逐值重算',()=>{
  assert.equal(readFileSync(join(__dirname,'samples.js'),'utf8').replaceAll('\r\n','\n'),generate());
});
