'use strict';
// T-044. The first room is played in the real Run, and every later win, reward and cost
// goes through the same Run. In particular no HP, reward or future RNG is injected.
const assert=require('node:assert/strict');
const B=require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');
const {fight,setup,plans,standard}=require('../../EXP-005-quality-calibration/prototypes/matrix.cjs');
const round=n=>+n.toFixed(3);
const count=xs=>xs.reduce((r,x)=>(r[x]=(r[x]||0)+1,r),{});
const masks=['base','pierce','tide','all'];
function arrange(r,positions){
  assert(r.editable);
  const target=Object.entries(positions);
  for(const p of [...r.hero.items]){
    if(p.x && !(positions[p.uid]?.[0]===p.x && positions[p.uid]?.[1]===p.y && (positions[p.uid]?.[2]||0)===p.r))
      assert(r.move({...p,x:0,y:0}));
  }
  for(const [id,[x,y,rot=0]] of target){
    const p=r.item(+id);
    assert(p,'missing piece '+id);
    if(p.x!==x||p.y!==y||p.r!==rot)assert(r.move({...p,x,y,r:rot}));
  }
  assert.equal(r.over,0);
}
function layout(r,m){
  const W=r.box.w,c=(W+1)/2,h=r.box.h;
  const a={1:[1,1],2:[c-1,h-1],3:[W,1]};
  if(m==='split'||m==='join'){
    assert.equal(W,5);
    return {1:[2,5],2:[3,3],3:m==='split'?[1,1]:[3,2]};
  }
  if(m==='direct')return {1:[1,5],2:[2,3],3:[4,2]};
  assert(masks.includes(m));
  const {blade,claw,relic}=r.acquired;
  if(m==='pierce'||m==='all'){assert(blade);a[blade]=[c+1,h-1]}
  if(m==='tide'||m==='all'){assert(claw&&relic);a[claw]=[c,1];a[relic]=W===3?[1,2]:[c-1,1]}
  return a;
}
function choose(x,r){return typeof x==='function'?x(r):x}
function play(r,m,times,policy,edit){
  let pos=layout(r,m);
  if(edit)pos=edit(r,pos);
  arrange(r,pos);assert(r.start());
  const f=r.game,big=f.me.byId[2],cup=f.me.byId[1];
  for(const t of times){
    f.advance(t);
    if(f.done)break;
    const ready=f.me.groups.filter(g=>B.full(g)&&
      !(policy.includes('feed')&&cup===g&&!big.stat.used)&&
      !(policy.includes('clear')&&g.hit&&!g.pierce&&f.foe.shield>0));
    ready.sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if(ready.length)assert(f.click(ready[0].id));
    if(f.done)break;
  }
  assert(f.done&&r.settle());
  r.report.layout=m;r.report.policy=policy;
  r.report.attack=big.stat.used;
  r.report.taken=round(f.me.ledger.damage);
  r.report.sub=f.events.filter(e=>!e.side&&e.type==='fire'&&e.wet).length;
  r.report.firstWet=f.events.find(e=>!e.side&&e.type==='fire'&&e.wet)?.t;
  r.after();
}
function begin(o={}){
  const {seed=24,times=standard,blade=true,early=0,temple='hp',camp='rest'}=o;
  const r=new B.Run(seed);r.acquired={};r.log={};
  assert(r.enter(o.entry||'1B'));
  fight(r,setup(o.startLayout||'original','ready',o.opening||times));
  if(!r.report.win)return r;
  r.log.early=[...r.loot];
  const pick=choose(early,r);
  assert(r.reward(pick));
  if(pick)r.acquired.early=r.uid;
  assert(r.enter('2B'));
  if(blade){assert(r.pact());r.acquired.blade=r.uid}
  else assert(r.leave());
  assert(r.enter('3C'));
  if(camp==='hit')assert(r.refine(2,'hit'));
  else if(!r.rest())assert(r.improve(0));
  assert(r.enter('4B'));
  r.log.mark=[...r.mark];
  if(temple==='hp')assert(r.improve(0));
  else {
    const [axis,n]={split:[0,1],pulse:[0,2],thin:[1,2],wide:[1,1]}[temple];
    assert(r.replace(axis,n)&&r.confirm()&&r.leave());
  }
  return r;
}
function resume(r,o={}){
  const {times=standard,via='5C',tide=true,late=0,afterCamp='rest',kit={},policy={},edit={}}=o;
  if(r.stage==='end')return r;
  for(const id of [via,'6B','7A','8A']){
    assert(r.enter(id));
    if(id==='5C'){
      if(tide){assert(r.pact());r.acquired.claw=r.uid-1;r.acquired.relic=r.uid}
      else assert(r.leave());
    }else if(id==='7A'){
      if(choose(afterCamp,r)==='hit')assert(r.refine(2,'hit'));
      else if(!r.rest())assert(r.improve(0));
    }else{
      play(r,choose(kit[id]||'base',r),o.clocks?.[id]||times,choose(policy[id]||'ready',r),edit[id]);
      if(r.stage==='end')break;
      assert.equal(r.stage,'loot');
      const elite=id==='6B';
      r.log[elite?'late':'middle']=[...r.loot];
      const pick=elite?choose(late,r):choose(o.middle||0,r);
      assert(r.reward(pick));
      if(!elite&&pick)r.acquired.middle=r.uid;
      if(elite){
        if(pick)r.acquired.late=r.uid;
        assert(r.improve(0));
      }
    }
  }
  return r;
}
const route=(o={})=>resume(begin(o),o);
const state=r=>r.report.win?'win':r.report.node;
const at=(r,node)=>r.battles.find(b=>b.node===node);
function summary(r){
  return {state:state(r),log:r.log,hp:r.receipts.map(v=>[v.id,round(v.hp)]),
    battles:r.battles.map(b=>[b.node,round(b.left),round(b.t),b.attack,b.sub,b.policy]),gold:r.gold};
}
const schedule=(elite,boss,extra={})=>({kit:{'6B':elite,'8A':boss},...extra});
const old=(s,mode='ready',times=standard)=>({blade:false,via:'5B',temple:'split',times,
  kit:{'5B':s[0]==='J'?'join':'split','6B':s[1]==='J'?'join':'split','8A':s[2]==='J'?'join':'split'},
  policy:{'5B':mode,'6B':mode,'8A':mode}});
function runSet(o){return plans.map(times=>state(route({...o,times})))}
if(require.main===module){
  for(const s of ['SSS','SJS','JJJ'])console.log(s,JSON.stringify(summary(route(old(s)))));
  for(const a of masks)for(const b of masks){
    const r=route(schedule(a,b));
    console.log(a,b,state(r),r.battles.slice(1).map(x=>[round(x.start),round(x.left),x.attack,x.sub]));
  }
}
module.exports={B,assert,round,count,plans,standard,masks,arrange,layout,begin,play,resume,route,state,at,summary,schedule,old,runSet};
