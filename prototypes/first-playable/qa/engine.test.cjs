const {test}=require('node:test'), assert=require('node:assert/strict');
const B=require('../src/cards.js');require('../src/engine.js');
const {loadout:kit,initial,enemy,fight,preview,full,effects,build,refresh}=B;
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y);
const dummy=()=>kit(0,0,[],100);
function balance(s) {
  const l=s.ledger;
  near(l.heart,l.charge+l.land);
  near(l.heart+l.injected,s.groups.reduce((v,g)=>v+g.v,s.pool)+l.spent+l.drain+l.spill);
  near(l.charge+l.pump,s.groups.reduce((v,g)=>v+g.v,0)+l.release+l.spent+l.shaken);
}
test('4 L 截流 → 左右各 1 → 点击断流和泄洪',()=>{
  const f=fight(initial(),dummy()).advance(2);
  near(f.me.flow.rates[2],1);near(f.me.flow.rates[3],1);
  assert.ok(f.click(1));near(f.me.pool,4);assert.deepEqual(f.me.flow.rates,{1:2});
  assert.ok(!f.click(1));f.advance(4);near(f.me.groups[1].v,0);balance(f.me);
});
test('四邻域合并、共享热区、定向及冲突双劈、壁流、圣物穿透',()=>{
  const a=initial();a.items[2].y=3;
  const s=preview(a);assert.equal(s.groups.length,2);near(s.flow.incoming[2],2);
  const f=fight(a,dummy()).advance(8);assert.ok(f.click(3));near(f.me.shield,7);near(f.foe.hp,130);
  const p=kit(0,2,[[3,2,6],[3,3,6],[15,1,5],[5,1,3]]);
  near(preview(p).flow.floor,2);assert.ok(!preview(p).relics[0].wet);
  p.items[1].r=1;const m=preview(p);near(m.flow.incoming[4],1);assert.ok(m.relics[0].wet);
  const g=fight(p,dummy()).advance(4);near(g.me.flow.rates[4],1);assert.ok(!g.me.relics[0].active);
  g.click(2);assert.ok(g.me.relics[0].active);balance(g.me);
});
test('巨潮兽自然转态、预警分流补差、血祭碑回差',()=>{
  const f=fight(initial(),enemy('boss')).advance(8);
  near(f.foe.groups[1].at,9.5);f.advance(9.5);
  for(const g of f.foe.groups.slice(2)){near(g.v,1.5);assert.ok(g.sub)}
  near(f.foe.pool,12);near(f.me.ledger.damage,17);near(f.me.pool,13.5);
  f.advance(11.375);near(f.foe.pool,7);near(f.foe.ledger.pump,5);near(f.me.ledger.damage,29);
  near(f.me.ledger.injected,16);balance(f.foe);balance(f.me);
});
test('碎铃 8.5 秒打断，震洒 3 L，免疫和重读',()=>{
  const p=kit(0,0,[[1,3,5],[15,5,5],[3,2,4],[4,4,4],[5,2,2],[8,4,2],[2,1,1]]);
  const f=fight(p,enemy('boss')).advance(8.5);
  assert.ok(f.click(4));near(f.foe.pool,3);near(f.foe.groups[1].safe,11.5);
  near(f.foe.groups[1].v,9);f.advance(9.5);near(f.me.ledger.damage,0);
  f.advance(10);near(f.foe.groups[1].at,11.5);
  f.advance(11.5);near(f.me.ledger.damage,17);balance(f.me);balance(f.foe);
});
test('盾只挡攻心，盾重置与过期',()=>{
  const f=fight(initial(),enemy('boss')).advance(8.5);f.click(3);f.advance(9.5);
  near(f.me.ledger.damage,10);near(f.me.ledger.absorbed,7);near(f.me.pool,16.5);
  const g=fight(kit(0,0,[[2,3,5]]),dummy()).advance(2);
  g.click(1);g.advance(4);g.click(1);g.advance(6);near(g.me.shield,14);
  g.advance(7);near(g.me.shield,0);
});
test('浸没争水、底缘回差、洁净、漫顶、抽水解除',()=>{
  const f=fight(kit(0,0,[[12,1,1],[13,4,1],[16,5,3],[14,2,4]]),dummy());
  const s=f.me;s.pool=20;refresh(s);assert.ok(!s.relics[0].active);
  s.pool=.01;refresh(s);f.advance(1/120);
  near(s.groups[0].v,.01/3);near(s.groups[1].v,.02/3);near(s.pool,0);assert.ok(s.relics[0].active);
  s.pool=50;refresh(s);near(s.flow.q,3.5);s.groups[2].v=6;
  f.click(4);near(s.pool,42);assert.ok(!s.over);near(s.flow.q,2);
  const d=fight(dummy(),dummy()).advance(26);near(d.me.ledger.overflow,1.75);
});
test('护膜、穿盾、嗜血、血锚、血泵和流速边界',()=>{
  function fx(ns,wet=false){
    const s=build(kit(0,0,ns.map((n,i)=>[n,1+i,1,1])));
    const g=s.groups[0];g.sub=wet;
    return effects(s,g,{shield:1,hp:70});
  }
  near(fx([11]).shield,6);near(fx([5,8,8,9]).heal,18);
  near(fx([5,8]).heal,7);near(fx([5,10]).flood,10);
  near(fx([12,13],true).hit,15);near(fx([12,13],true).flood,4);
  near(fx([14]).heal,5);near(fx([14]).shield,3);
  const s=build(kit(2,1,[]));s.clot=3;near(B.rate(s),1.2);
  s.t=4.5;near(B.rate(s),2.4);s.clot=0;near(B.rate(s),2.8);
});
test('血沸、减疗、同时归零、真正先归零',()=>{
  const f=fight(kit(0,0,[[14,1,2]],350),dummy());
  f.foe.hp=410;
  for(const t of [40,45,50,55]){
    f.advance(t);const n=(t-35)/5;near(B.stepHeat(t),n);
    near(effects(f.me,f.me.groups[0]).heal,6*(1-n/4));
  }
  const g=fight(initial(),initial());g.foe.groups[0].ai='hold';g.foe.groups[1].ai='hold';g.foe.groups[2].ai='hold';
  g.advance(80);assert.ok(g.tie&&!g.win);
  const h=fight(dummy(),dummy());h.me.hp=.005;h.foe.hp=.004;h.advance(.1);assert.ok(h.win);near(h.me.hp,.001);
});
test('5 个敌阵 × 3 心 × 3 瓶，随机合法布局与输入，逐战守恒可重放',()=>{
  let seed=24;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  for(const k in B.enemyInfo)for(let i=0;i<9;i++){
    const a=kit(i%3,Math.floor(i/3),[]),b=enemy(k);
    for(let uid=1;uid<=20;uid++){
      const p=B.piece(uid,1+Math.floor(rnd()*17),1+Math.floor(rnd()*6),1+Math.floor(rnd()*6),uid%2);
      if(B.fits(p,a.items,B.bottles[a.bottle]))a.items.push(p);
    }
    const f=fight(a,b);
    for(let j=0;j<600&&!f.done;j++){
      f.advance(j/10);
      for(const g of f.me.groups)if(full(g)&&rnd()<.3)f.click(g.id);
    }
    assert.ok(f.done);balance(f.me);balance(f.foe);
    const r=fight(a,b);for(const u of f.inputs)r.advance(u.t).click(u.uid);
    r.advance(60);assert.deepEqual(r.events,f.events);
  }
});

test('双路合流只绘一条等量出水，预览和实战相符',()=>{
  const a=kit(1,0,[[5,2,4],[2,4,4],[1,1,1],[1,5,1]]);
  const p=preview(a),f=fight(a,dummy()).advance(5);
  assert.equal(p.flow.visible.filter(e=>e.from!==0&&e.end===1).length,2);
  const segs=f.me.flow.visible.filter(e=>e.from!==0);
  assert.equal(segs.length,2);for(const seg of segs)near(seg.q,1.2);
  near(f.me.flow.rates[3],1.2);near(f.me.flow.rates[4],1.2);balance(f.me);
});
test('同一目标 3 秒内的第二次震荡只抵抗，不清空蓄水',()=>{
  const f=fight(kit(1,0,[[4,2,5],[4,4,5]]),enemy('boss')).advance(8.5);
  assert.ok(f.click(1));near(f.foe.groups[1].v,9);
  f.advance(10);assert.ok(f.click(2));
  near(f.foe.groups[1].at,11.5);near(f.foe.ledger.shaken,3);
  assert.equal(f.events.filter(e=>e.type==='resist').length,1);
  f.advance(11.5);near(f.me.ledger.damage,17);balance(f.foe);balance(f.me);
});
test('主动割裂与凝血 4 秒失效，战斗到任意中间帧不改变结果',()=>{
  for(const [n,q,t] of [[7,2.8,4],[3,1.6,2]]){
    const a=kit(0,0,[[n,n===7?2:3,4]]);
    const f=fight(a,dummy()).advance(t);f.click(1);near(f.foe.flow.q,q);
    f.advance(t+3.99);near(f.foe.flow.q,q);f.advance(t+4);near(f.foe.flow.q,2);
    const g=fight(a,dummy());
    for(let i=0;i<t*60;i++)g.advance(i/60);
    g.advance(t).click(1);g.advance(t+4);assert.deepEqual(f.events,g.events);balance(f.foe);
  }
});
