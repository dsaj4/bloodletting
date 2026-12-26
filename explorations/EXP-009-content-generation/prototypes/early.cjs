'use strict';
// T-064. No future draws, input times or health outcomes in the decisions.
const C=require('./amber-routes.cjs');
const {B,assert,seedFor,ids,clocks,drive,order,round,shot,kits,combine,sell,arrange,count,sum,med,log}=C;
const spans=[[41409,41472],[41473,41728],[41729,41856]];
const batch=(j=process.argv.includes('--last')?2:process.argv.includes('--test')?1:0)=>ids(...spans[j]);
const clone=r=>Object.assign(Object.create(B.Run.prototype),structuredClone(r));
const starts=new Map();
function start(i,loot=0){
  const k=[i,loot].join();
  if(!starts.has(k)){
    const r=new B.Run(seedFor(i));r.i=i;
    fight(r,'1A','std','now');
    assert(r.report.win);
    r.first=r.loot.slice();assert(r.reward(loot)&&r.enter('2A'));
    r.initial=r.shelf.slice();
    for(const name of ['game','report','opponent'])delete r[name];
    r.battles=[];starts.set(k,r);
  }
  return clone(starts.get(k));
}
function when(wait){
  if(typeof wait==='function')return wait;
  if(typeof wait==='number')return (f,g,used)=>{
    if(f.foe.shield>0&&g.hit&&!g.pierce)return false;
    const dam=f.foe.groups.find(x=>x.shield&&x.cap===12);
    if(used&&dam&&+dam.v.toFixed(1)<wait)return false;
    return g;
  };
  return order({wait:'now'},wait!=='now');
}
const places={
  all:[1,3,2],blade:[1,2],guard:[3,2],hammer:[2],loan:[2,4],withG:[2,3,4],withB:[2,1,4]
};
function layout(r,k){
  if(typeof k==='function')return k(r);
  if(k in places)return combine(r,places[k]).where;
  if(Array.isArray(k))return combine(r,k).where;
  return kits[k]||k;
}
function fight(r,node,how='all',wait='clear',time){
  assert(r.enter(node),node);arrange(r,layout(r,how));
  const moves=r.history.length;assert(r.start());
  drive(r.game,time||clocks(r.i)[node],when(wait));
  assert(r.settle());r.report.moves=moves;r.after();return r.report;
}
function buy(r,act){
  if(typeof act==='function')return act(r);
  if(act==='pierce')assert(r.refine(2,'pierce'));
  else if(act==='shield')assert(r.refine(3,'shield'));
  else if(act==='blood')assert(r.buy(4));
  else if(typeof act==='string'&&act.startsWith('slot'))assert(r.buy(+act.slice(4)));
  else for(let k=0;k<act;k++)assert(r.refine(2,'hit'));
}
function begin(i,o={}){
  const r=start(i,o.loot||0);r.orig=r.hero.hp;
  buy(r,o.pay??0);r.opening=r.gold;assert(r.leave());
  const b=fight(r,o.node||'3B',o.how||'all',o.wait??'clear',o.time);
  r.third=b;
  if(!b.win||o.stop)return r;
  r.prize=r.loot.slice();
  const take=typeof o.take==='function'?o.take(r):o.take||0;
  assert(r.reward(take));if(r.stage==='bonus')assert(r.improve(0));
  assert(r.enter('4A'));
  if(o.normal)assert(r.improve(0));
  else assert(r.replace(1,1)&&r.confirm()&&r.leave());
  if(o.detour)return r;
  assert(r.enter('5A'));r.newShelf=r.shelf.slice();r.before=r.gold;
  buy(r,o.late||0);return r;
}
function report(b){
  return {node:b.node,w:b.win,start:round(b.start),hp:round(b.left),end:round(b.left+b.restore),t:round(b.t),
    taps:b.inputs.length,move:b.moves,hit:round(b.me.damage),block:round(b.me.absorbed),heal:round(b.me.heal),lost:round(b.start-b.left)};
}
function compact(r){
  return {i:r.i,...report(r.third),wallet:r.gold,pre:r.opening,extra:r.hero.extra};
}
const run=(a,o)=>a.map(i=>compact(begin(i,o)));
const num=(a,fn)=>a.filter(fn).length;
const clean=(a,k)=>a.length?round(med(a,k)):null;
function stats(a){
  const b=a.filter(x=>x.w),v=['start','hp','end','t','taps','hit','block','heal','wallet'];
  return {n:a.length,w:b.length,mid:v.map(k=>clean(b,k)),tap:count(b.map(x=>x.taps)),full:num(b,x=>x.end===60)};
}
function delta(a,b,k='end'){
  assert(a.length===b.length);
  return count(a.map((x,j)=>{const y=b[j];assert.equal(x.i,y.i);
    return !x.w&&!y.w?'dead':x.w!==y.w?x.w?'W':'L':x[k]===y[k]?'=':x[k]>y[k]?'W':'L';
  }));
}
function view(b){
  return b.events.filter(e=>e.type==='fire').map(e=>[round(e.t),e.side,round(e.damage),e.shield,e.blocked,e.healed]);
}
if(require.main===module){
  const a=batch();
  for(const node of ['3A','3B']){
    const base=run(a,{node});
    for(const pay of [0,1,2,'shield','pierce','blood']){
      const o={node,pay,how:pay==='blood'?'withG':'all'},v=pay?run(a,o):base;
      log({node,pay,s:stats(v),pre:delta(v,base,'hp'),end:delta(v,base),taps:delta(v,base,'taps')});
    }
  }
}
module.exports={...C,spans,batch,clone,start,when,layout,fight,buy,begin,report,compact,run,num,clean,stats,delta,view};
