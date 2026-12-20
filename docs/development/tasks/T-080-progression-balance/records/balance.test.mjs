import test from 'node:test';
import assert from 'node:assert/strict';
import { B,begin,paths,original,seedFor,round,battle } from './battle-lab.mjs';
import { play,regression } from './act-one.mjs';
import { voyage,model } from './voyage.mjs';

test('真实战报与旧首奖回归',()=>{
  let events=0;
  for(const b of original.battles) {
    const f=B.fight(b.spec,B.enemy(B.nodes[b.node].type));
    for(const p of b.inputs){f.advance(p.t);assert(f.click(p.uid))}
    f.advance(80);
    assert.deepEqual(f.events,b.events);
    events+=f.events.length;
  }
  assert.equal(events,153);
  assert.deepEqual(regression('old').map(row=>row[2]),[19.117,28.117,33,13]);
  assert.deepEqual(regression().map(row=>row[2]),[17.8,14,13.5,11]);
});
test('新旧留出互斥，全部 35 路真实连线',()=>{
  const labels={dev:32,reef1:64,reef2:64,reef3:96,pair:512,'voy-dev':16,bay1:48,bay2:48,bay3:80,bay4:64,bay5:48,bay6:128,bay7:256,bay8:64};
  const seeds=new Set();
  for(const [key,n] of Object.entries(labels))for(let i=0;i<n;i++){
    const s=seedFor(key,i);assert(!seeds.has(s)&&s>10000);seeds.add(s);
  }
  for(const p of paths) {
    const r=begin(24,'bell');
    assert(r.open.includes(p[0]));
    assert.equal(p.length,8);
    for(const [i,id] of p.slice(1).entries())assert(B.nodes[p[i]].next.includes(id));
  }
});
test('缓存、完整输入和 Run 原生结算一致，检查对照胜负与战后资源',()=>{
  for(const seed of [24,seedFor('reef2',0)])for(const kit of ['bell','guard'])
    for(const route of [0,4,13,25])for(const plan of ['zero','mix','stop']){
      const o={seed,kit,route,plan,version:'tide78'};
      const z=play(o),detail=play({...o,detail:true});
      assert.equal(z.win,detail.win);
      for(const [i,s] of detail.fights.entries()){
        const r=begin(seed,kit);
        r.hero=structuredClone(s.spec);r.node=B.nodes[s.id];r.stage='prep';r.opponent=s.enemy;
        assert(r.start());
        for(const p of s.f.inputs){r.game.advance(p.t);assert(r.game.click(p.uid))}
        r.game.advance(80);assert(r.settle());
        assert.deepEqual(s.f.events,r.report.events);
        assert.equal(r.hero.hp,z.fights[i].after);
        assert.equal(r.report.left,z.fights[i].f.left);
        assert.equal(r.report.win,z.fights[i].f.win);
      }
    }
});
test('接舷只改敌方实例，延后生效且不污染上一版',()=>{
  const opts={seed:24,kit:'bell',route:0,hand:'slow'};
  const last=version=>play({...opts,version}).fights.at(-1).f;
  assert.equal(last('trial').cut,0);
  const f=last('tide78');
  assert.equal(f.cut,8);assert.deepEqual(f.warns[0].slice(0,2),[8.5,10]);
  assert.equal(last('trial').cut,0);
  assert.equal(B.cards[25].hit,4);assert.equal(B.cards[5].cap,8);
});
test('三幕真实承接，独立起手不改变同站报价，终战不回充',()=>{
  const o={seed:24,route:'risk',version:'passage'};
  const z=voyage(o);
  assert(z.win);assert.equal(z.log.length,24);
  assert.equal(round(z.log.at(-1).post.hp),23.72);
  assert.equal(z.log.at(-1).restore,undefined);
  assert(z.log.every(s=>!s.refine));
  for(const [i,s] of z.log.slice(1).entries())assert.deepEqual(s.pre,z.log[i].post);
  for(const kit of ['guard','bell']){
    const q=voyage({...o,plan:'mix',kit});
    for(const [i,s] of q.log.entries()) if(s.offer)assert.deepEqual(s.offer,z.log[i].offer);
    assert(q.log.some(s=>s.refine));
  }
});
test('接舷预充有代价，满炉与预警分别计反应时间',()=>{
  const z=voyage({seed:40585361,route:'trade',version:'passage',detail:true});
  const s=z.log.at(-1),spec=structuredClone(s.spec);
  assert.equal(round(s.f.left),11.287);
  const hook=spec.items.find(p=>p.x&&p.n===46);
  Object.assign(hook,{x:2,y:5,r:0});
  assert(B.fits(hook,spec.items,B.bottles[spec.bottle]));
  for(const [hand,t] of [['prime',8.5],['primeReact',8.65],['primeReactSlow',8.8]]){
    const f=battle(spec,s.opponent,hand);
    assert.equal(f.fired.find(e=>e[1]===hook.uid)[0],t);
    assert.equal(f.cut,8);
    if(hand==='prime')assert(!f.win);
  }
});
test('吻合钳精修一次，机制变体只施加到已修的实例',()=>{
  const play=clamp=>voyage({seed:84192145,route:'early',plan:'mix',version:{...model.passage,clamp}});
  assert.equal(play(false).at,'2-3');
  const v=play(true);
  assert(Math.abs(v.log.at(-1).post.hp-34)<1e-6);
  const s=v.log.find(s=>s.id==='1-6');
  const p=s.spec.items.find(p=>p.x&&p.n===35);
  assert.equal(p.hit,1);assert.equal(p.vamp,.1);
  assert.equal(B.cards[35].vamp,.25);
  assert.equal(play(false).at,'2-3');
});
