'use strict';
// T-045. Deterministic policy comparisons, no change to the game or sampled loot.
const {B,assert,count,plans,standard,round,at,state,begin,play}=require('./journey.cjs');
const {fight,setup}=require('../../EXP-005-quality-calibration/prototypes/matrix.cjs');
const firsts=[2,4,8];
function buy(r,action){
  const before=r.gold,life=r.hero.hp,stock=[...r.shelf];
  if(typeof action==='function')action=action(r);
  const recharge=action==='spend'?Math.floor(r.gold/6):Number.isInteger(action)?action:0;
  if(action==='pierce')assert(r.refine(2,'pierce'));
  for(let j=0;j<recharge;j++)assert(r.refine(2,'hit'));
  r.log[r.node.id]={stock,before,after:r.gold,life:round(life-r.hero.hp),hit:r.item(2).hit||0,pierce:!!r.item(2).pierce};
  assert(r.leave());
}
function claim(r,k,offer=0){
  assert.equal(r.stage,'loot');r.log[k]=[...r.loot];
  const n=typeof offer==='function'?offer(r):offer;
  assert(r.reward(n));
  if(n)r.acquired[k]=r.uid;
  if(r.stage==='bonus')assert(r.improve(0));
}
function temple(r,name){
  r.log.mark=[...r.mark];
  if(name==='hp')assert(r.improve(0));
  else assert(r.replace(0,name==='split'?1:2)&&r.confirm()&&r.leave());
}
function fightNode(r,o,id){
  const {slot={},edits={},policy={},times=standard}=o;
  const select=slot[id]??(id==='6B'&&r.acquired.blade?'blade':'early');
  const item=typeof select==='function'?select(r):select;
  const edit=(s,p)=>{
    if(item!=='empty'){
      const uid=s.acquired[item];
      assert(uid,'missing '+item);
      p[uid]=[4,4];
    }
    if(o.tide==='use'||o.tide==='boss'&&id==='8A'){
      p[s.acquired.claw]=[3,1];p[s.acquired.relic]=[2,1];
    }
    return edits[id]?edits[id](s,p):p;
  };
  play(r,'base',o.clocks?.[id]||times,policy[id]||'ready',edit);
  r.report.slot=item;
  if(r.report.win&&id!=='8A')claim(r,id,o.rewards?.[id]||0);
}
function route(o={}){
  const {side='left',seed=131,early=2,times=standard,front=0,hard=false,
    endShop='spend',templeName=side==='left'?'hp':'split',last='rest',path='elite',tide='skip'}=o;
  let r;
  if(side==='left'){
    r=new B.Run(seed);r.acquired={};r.log={};
    assert(r.enter('1A'));
    fight(r,setup(o.startLayout||'direct','ready',o.opening||times));
    if(!r.report.win)return r;
    claim(r,'early',early);
    assert(r.enter('2A'));buy(r,front);
    const id=hard?'3B':'3A';
    assert(r.enter(id));fightNode(r,o,id);
    if(!r.report.win)return r;
    assert(r.enter('4A'));temple(r,templeName);
    assert(r.enter('5A'));buy(r,endShop);
  }else{
    assert.equal(side,'right');
    r=begin({seed,times,early,temple:templeName,blade:o.blade??true,camp:o.camp||'rest',
      startLayout:o.startLayout,opening:o.opening});
    if(r.stage==='end')return r;
    if(path==='tide'){
      assert(r.enter('5C'));
      if(tide==='skip')assert(r.leave());
      else{assert(r.pact());r.acquired.claw=r.uid-1;r.acquired.relic=r.uid}
    }else{
      assert(r.enter('5B'));fightNode(r,o,'5B');if(!r.report.win)return r;
    }
  }
  const next=side==='left'?(o.lateElite?'6B':'6A'):path==='shop'?'6C':'6B';
  assert(r.enter(next));
  if(next==='6C')buy(r,endShop);
  else {fightNode(r,o,next);if(!r.report.win)return r}
  assert(r.enter('7A'));
  if(last==='hit')assert(r.refine(2,'hit'));
  else if(!r.rest())assert(r.improve(0));
  assert(r.enter('8A'));fightNode(r,o,'8A');
  assert.equal(r.stage,'end');
  return r;
}
function mini(r){
  return {end:state(r),cash:r.gold,steps:r.battles.slice(1).map(b=>[b.node,round(b.start),round(b.left),
    round(b.t),round(b.me.heal),round(b.me.absorbed),round(b.enemy.absorbed)]),
    upgrades:r.item(2).hit||0,events:r.receipts.map(x=>[x.id,round(x.hp),x.gold])};
}
const all=o=>plans.map(times=>mini(route({...o,times})));
const stats=rows=>count(rows.map(x=>x.end));
const cases=['elite','shop','pass','bench','both','boss'];
const right=(early,k,opts={})=>({early,side:'right',
  path:['elite','shop'].includes(k)?k:'tide',tide:({pass:'skip',bench:'bench',both:'use',boss:'boss'})[k]||'skip',...opts});
function lefts(){
  return firsts.map(early=>[early,...[false,true].flatMap(hard=>[0,2,'pierce'].map(front=>stats(all({early,hard,front}))))]);
}
function rights(){
  return firsts.map(early=>[early,...cases.map(k=>stats(all(right(early,k)))),stats(all(right(early,'shop',{endShop:0})))]);
}
if(require.main===module){
  for(const x of process.argv.slice(2))console.log(x,JSON.stringify(x==='left'?lefts():rights()));
}
module.exports={B,assert,round,count,plans,standard,state,at,route,mini,all,stats,firsts,lefts,rights,right,cases};
