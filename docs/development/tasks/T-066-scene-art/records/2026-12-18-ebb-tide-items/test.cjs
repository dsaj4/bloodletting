// Deterministic, isolated engine tests. Unlike play.py these tests explicitly
// construct states to probe conditions, including exact thresholds and ties.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {BL:B,EbbItems:E}=require('./build.cjs').engine(),n=E.n;
const stats=new Map(),notes=[];
const mark=(ids,note)=>{notes.push(note);for(const id of ids)stats.set(id,[...(stats.get(id)||[]),note])};
const spec=rows=>B.loadout(0,0,rows.map(([i,...p])=>[i<0?-i:n(i),...p]));
const duel=(rows,op=[])=>B.fight(spec(rows),spec(op));
const ready=(s,...ids)=>{
  if(!ids.length)ids=s.groups.map(o=>o.id);
  for(const id of ids){const g=s.byId[id];g.v=g.cap}
  B.refresh(s);return s
};
const current=(f,id=1)=>B.effects(f.me,f.me.byId[id],f.foe);
function fire(f,id=1){
  assert(f.click(id));
  return f.events.findLast(e=>e.type==='fire'&&!e.side)
}
const hit=(f,id=1)=>fire(f,id).hit;
const equal=assert.equal;
for(const [key,[,,rows]] of Object.entries(E.kits)){
  const f=duel(rows);
  f.advance(11);
  const s=f.me;
  assert(Math.abs(s.ledger.charge+s.ledger.land-s.ledger.heart)<1e-6,key)
}
for(const v of E.list){
  const c=B.piece(1,v.n,2,2);
  const [w,h]=B.dimensions(c);
  equal(w,v.w);equal(h,v.h);equal(B.cells(c).length,w*h);
  assert.deepEqual(B.dimensions(B.turn(c)),[h,w]);
  if(v.spout)equal(B.direction(B.turn(c)),v.locked?v.spout:-v.spout);
  if(v.locked)equal(B.turn(c).r,0);
  const f=duel([[v.tide,3,6-h]]);
  if(!v.relic){
    f.advance(v.cap/2);
    assert(B.full(f.me.byId[1]),v.id);
    const event=fire(f);
    assert(event&&event.uid===1&&f.me.byId[1].v===0,v.id);
    for(const k of ['hit','shield','heal','drain','flood','bells','quake','damage'])assert(Number.isFinite(event[k]),v.id+'/'+k)
  }
  const r=new B.Run(24);
  r.node=B.nodes['1A'];r.stage='loot';r.loot=[v.n];assert(r.reward(v.n));const id=r.uid;
  equal(r.stash.at(-1).n,v.n);assert(r.arrange());assert(r.move({...r.item(id),x:1,y:1}));
  assert(r.confirm());assert(r.enter('1A'));assert(r.start());assert(r.game.me.byId[id]);
}
for(let i=0;i<2;i++){
  const f=duel(E.kits.lantern[2]);f.advance(6);
  if(i){equal(fire(f).shield,4);equal(hit(f,2),9)}
  else equal(hit(f,2),7)
}
mark([15,16],'先发动旱鲨牙造成 7 点伤害。先发动引航灯得 4 点护盾，再发动旱鲨牙造成 9 点伤害');
{
  const f=duel(E.kits.nest[2]);f.advance(10);
  equal(f.me.groups[0].beak,1);assert(Math.abs(f.me.byId[5].v-6)<1e-6);
  equal(f.me.flow.rates[5],2);equal(f.me.flow.incoming[3],undefined);
  equal(hit(f,3),13);f.advance(12);equal(f.me.byId[1].beak,-1);equal(fire(f).heal,4);
  const h=duel(E.kits.nest[2]);h.advance(11.05);
  equal(hit(h,5),7);const a=fire(h,3);equal(a.hit,13);assert(a.lights[0].second);
  h.advance(14);equal(current(h,3).lights.length,0);
  const j=duel([[21,3,4],[27,4,4],[16,2,3],[34,5,2]]);
  ready(j.me,1,3);equal(j.me.byId[1].beak,0);equal(current(j).heal,3);
}
mark([15,16,21,104,105],'鱼眼灯镜让断流的旱鲨牙造成 13 点伤害。母鹈鹕择食时回心 4 L。分芯剪让两件各获一次加成');
{
  const f=duel([[17,3,5],[22,2,3]]);
  f.advance(6);const e=fire(f,2);
  equal(e.shield,7);equal(e.hit,4);equal(fire(f).heal,2);
  const h=duel([[18,3,4],[35,4,3]]);
  h.advance(6);const e2=fire(h,2);equal(e2.flood,11);equal(e2.bells,2);equal(hit(h),11)
}
mark([17,18,22,35],'船医的提灯传递 5 点护盾，袖叉合计提供 7 点。鲸油长灯传递 7 L，浮标钟共强灌 11 L，悬钟 2 口');
{
  const f=duel(E.kits.ember[2],[[28,3,5]]);
  f.foe.groups[0].ai='hold';f.advance(10.1);equal(hit(f,3),12);
  f.foe.groups[0].ai='';f.foe.groups[0].at=f.t+.02;f.advance(10.2);
  assert(f.events.some(e=>e.type==='wick'));equal(f.me.shield,0);
  f.advance(14.2);equal(hit(f,3),12);equal(hit(f),16)
}
mark([19,28,116],'割影灯与断桅斧共 16 点基础伤害，传递 8 点。敌方破盾后重置传递，袖叉再次造成 12 点伤害');
{
  const f=duel([[15,3,5],[20,1,3],[106,1,5]],[[28,3,5]]);
  ready(f.me);ready(f.foe);f.foe.groups[0].at=1;
  equal(current(f,2).quake,0);fire(f);equal(fire(f,2).quake,6);equal(f.foe.pool,18);
  const h=duel([[15,3,5],[16,2,3],[106,1,3]]);
  ready(h.me);h.foe.shield=10;fire(h);equal(fire(h,2).damage,9);equal(h.foe.shield,10)
}
mark([20,106],'哑水雷断流时强灌 12 L 并震荡 6 L。锯齿船旗让旱鲨牙造成 9 点穿盾伤害');
{
  const f=duel([[23,3,5],[46,2,3]]);
  f.advance(4);equal(fire(f).shield,6);equal(hit(f,2),10);equal(f.me.shield,0);
  const g=duel([[22,1,4],[107,2,4],[23,4,4]]);
  ready(g.me);equal(fire(g).shield,5);equal(fire(g,3).shield,6);
  const h=duel([[28,3,5],[22,4,4],[108,3,4]]);
  ready(h.me);equal(hit(h),22)
}
mark([23,46,107,108],'左舵骨提供 6 点护盾，海蝎弩造成 10 点伤害。对枕鸥多给 3 点护盾，两面受照时比目鱼化石增加 4 点伤害');
{
  const f=duel([[34,3,5],[24,4,5],[109,3,1]],[[28,3,5]]);
  f.me.pool=10;ready(f.me);ready(f.foe);f.foe.groups[0].at=1;f.foe.bells=3;
  fire(f);equal(f.foe.bells,5);equal(f.foe.pool,6);equal(f.foe.groups[0].at,0);
  assert(f.events.some(e=>e.type==='bell'&&e.keep&&e.damage===5));
  const h=duel([[34,3,5],[24,4,5]],[[28,3,5]]);
  ready(h.me);ready(h.foe);h.foe.groups[0].at=1;h.foe.bells=3;
  fire(h);equal(h.foe.bells,4);
  const j=duel([[36,2,5],[37,1,3],[38,4,3],[38,5,3]]);
  ready(j.me);equal(fire(j).shield,12);equal(j.foe.bells,4);equal(fire(j,2).heal,2);
  equal(j.foe.bells,3);equal(hit(j,3),10);equal(j.foe.bells,0);
  const k=duel([[34,3,5],[110,2,3],[24,2,1]],[[23,3,5]]);
  ready(k.me);fire(k);ready(k.foe);k.advance(.01);
  assert(k.events.some(e=>e.type==='bell'&&e.pierce&&e.damage===2));equal(k.foe.shield,6)
}
mark([24,34,36,37,38,109,110],'先挂钟再震荡，钟声造成 5 点伤害。鲸须舌套保留悬钟，双锤不重复摘钟，石像的耳朵可让钟声穿盾');
{
  const f=duel([[27,2,4],[21,3,4],[24,4,5]],[[28,3,5]]);
  ready(f.me);ready(f.foe);f.foe.groups[0].at=1;
  const a=fire(f);equal(a.heal,6);equal(a.shield,9);equal(f.foe.groups[0].at,0);
  const j=duel([[43,3,5]],[[-5,2,5],[-1,4,5]]);
  ready(j.me);ready(j.foe);j.foe.groups[0].at=.1;
  fire(j);j.advance(.11);
  equal(j.me.ledger.injected,8);equal(j.foe.ledger.release,4);equal(j.foe.ledger.intercepted,8);
  const k=duel([[43,3,5],[24,4,5]],[[-5,2,5],[-1,4,5]]);
  ready(k.me);ready(k.foe);k.foe.groups[0].at=.1;fire(k);
  equal(k.foe.groups[0].hooks,0);
  const g=duel([[45,3,5]],[[22,1,1]]);
  g.foe.pool=10;ready(g.me);B.refresh(g.foe);equal(current(g).hit,8);ready(g.foe);equal(current(g).hit,3)
}
mark([21,24,27,43,45],'发动前有预警时，水手的第二副肺和母鹈鹕合计回心 6 L。接舷钩截取 8 L，打断预警则脱钩。猎潜叉在目标蓄水时造成 8 点伤害，蓄满后为 3 点');
{
  for(const [id,drain,hitN,flood,bells] of [[39,15,0,16,4],[41,11,8,15,3],[33,8,0,15,3]]){
    const f=duel([[35,3,5],[42,4,4],[id,2,5]]);
    f.advance(7.5);const a=fire(f);
    assert.deepEqual([a.drain,a.hit,a.flood,a.bells],[drain,hitN,flood,bells])
  }
  const f=duel([[44,1,1],[33,2,1],[28,3,1]]);
  f.me.pool=10;ready(f.me);equal(current(f).hit,16);f.me.byId[1].drawn=true;
  const e=fire(f);equal(e.hit,24);equal(e.flood,13);equal(f.me.pool,10)
}
mark([33,35,39,41,42,44],'三种搭配分别实抽 15、11、8 L，强灌 16、15、15 L。压舱铅先提高伤害，再计算倒灌');
{
  const f=duel([[40,2,5],[46,4,3],[112,1,3],[114,2,1],[115,4,1]]);
  f.me.pool=30;ready(f.me);assert(f.me.byId[3].brine);
  f.me.pool=26;B.refresh(f.me);const a=fire(f);
  equal(a.shield,5);equal(f.me.pool,12);assert(f.me.byId[3].active);
  const b=fire(f,2);equal(b.hit,10);equal(b.shell,true);equal(f.me.shield,10);assert(!f.me.byId[3].brine);
  const g=duel([[40,2,5],[114,2,1]]);
  g.me.pool=14;ready(g.me);equal(fire(g).heal,3);equal(g.me.pool,0);
  for(const k of [111,112,113]){
    const h=duel([[22,3,5],[k,1,5]]);
    h.me.pool=50;B.refresh(h.me);assert(h.me.byId[2].brine);
    h.me.pool=0;ready(h.me);const x=fire(h);
    equal(x.hit,k===111?10:4);equal(x.shield,k===112?13:2);equal(x.bells,k===113?3:0);
    ready(h.me);equal(current(h).flowers.length,0)
  }
}
mark([40,46,111,112,113,114,115],'三种花分别增加 6 点伤害、11 点护盾或 3 口悬钟。每次开花只生效一次。溺童的乳牙抽干回心 3 L');
{
  for(const [water,old,result] of [[0,0,[2,0,6]],[10,0,[10,3,0]],[0,6,[10,3,6]]]){
    const f=duel(E.kits.shell[2]);f.me.pool=water;f.me.shield=old;ready(f.me);const a=fire(f);
    assert.deepEqual([a.hit,f.foe.bells,f.me.shield],result)
  }
  const h=duel([[46,2,1],[48,3,1],[32,4,1]]);
  h.me.shield=9;h.me.pool=10;ready(h.me);const e=fire(h);
  equal(e.hit,15);equal(e.heal,7);equal(h.me.shield,3);
  const j=duel([[50,3,5],[28,1,5],[31,2,3],[46,3,3]]);
  j.foe.shield=20;ready(j.me);const a=fire(j);
  equal(a.theft,8);equal(j.me.shield,8);equal(fire(j,3).damage,13);equal(j.foe.shield,4);
  const k=duel([[49,3,5]],[[28,3,5]]);
  k.me.shield=6;ready(k.me);ready(k.foe);const b=fire(k);
  assert.deepEqual([b.shield,b.flood,b.quake,k.foe.pool],[11,10,6,16])
}
mark([31,32,46,47,48,49,50,115],'合并剥壳共消耗 6 点护盾。三件合计造成 15 点伤害，回心 7 L。鳞贼上限 8 点，破冰船首震荡 6 L 并强灌 10 L');
{
  const f=duel([[51,3,4],[22,1,2],[117,3,2]]);
  f.advance(3);equal(hit(f),9);equal(B.rate(f.me),2.8);
  f.advance(5.15);equal(hit(f),9);equal(B.rate(f.me),3.6);ready(f.me,2);equal(fire(f,2).shield,6);
  f.advance(9.2);equal(B.rate(f.me),2);
  for(const [k,expected] of [[25,1],[26,-1],[52,-1]]){
    const h=duel([[k,3,5],[22,1,2],[117,3,2],[16,5,2]]);
    ready(h.me);fire(h);equal(h.me.byId[3].needle,expected);
    if(expected===1)equal(current(h,2).shield,6);
    else equal(current(h,4).hit,12) // 9 after loss of feed plus the 3-point needle
  }
}
mark([25,26,51,52,117],'催命马刺每次造成 9 点伤害，流速先升至 2.8 再升至 3.6 L/s，4 秒后到期。流速变化会改变两心罗盘的指向');
{
  const h=duel([[53,1,5],[54,4,5]]);
  ready(h.me);h.me.hp=12;const a=fire(h);equal(a.hit,27);equal(a.healed,8);
  const f=duel(E.kits.last[2]);ready(f.me);f.me.hp=12;
  equal(current(f,2).threshold,14);equal(fire(f,2).heal,3);equal(hit(f),15);
  const k=duel([[53,1,5],[55,4,3],[118,1,3]]);
  k.me.hp=9;k.foe.bells=5;ready(k.me);fire(k,2);
  assert.deepEqual(k.events.filter(e=>e.type==='bell').map(e=>e.hit),[5,4]);equal(hit(k),25);
  const j=duel([[54,3,5],[39,4,5]]);
  j.me.pool=44;j.me.hp=1;ready(j.me);fire(j);assert(j.done&&!j.win);equal(j.me.ledger.drain,0)
}
mark([53,54,55,118],'鲸落与续命脐带合并造成 27 点伤害，回心 8 L。遗嘱按已满总量 14 L 判断。散场号敲出 5 点和 4 点伤害');
// Alternate route pressures and state integrity, including the three original bases.
for(let seed=1;seed<=100;seed++){
  const r=new B.Run(seed);
  r.stock();equal(r.shelf.length,5);assert(r.shelf.every(i=>B.cards[i]?.tide));
  const loot=E.loot({...r,node:{type:'left'},draw:r.draw.bind(r)});equal(new Set(loot).size,3)
}
{
  const f=duel([[30,2,5],[29,1,2]]);ready(f.me);
  const a=fire(f);equal(a.hit,8);equal(a.flood,12);
  equal(fire(f,2).shield,20);equal(f.me.shield,20)
}
mark([29,30],'撞船木占三格，造成 8 点伤害并强灌 12 L。铁棺盖单独提供 20 点护盾');
console.log('missing',E.list.filter(v=>!stats.has(v.tide)).map(v=>v.id));
for(const v of E.list)assert(stats.has(v.tide),v.id);
const summary=E.list.map(v=>({id:v.id,name:v.name,geometry:[v.w,v.h],cap:v.cap,port:v.port,assertions:stats.get(v.tide)}));
fs.writeFileSync(path.join(__dirname,'checks.json'),JSON.stringify(summary,null,2)+'\n');
console.log('PASS',summary.length,'cards',notes.length,'sets of linked assertions, 100 shop and loot seeds');
