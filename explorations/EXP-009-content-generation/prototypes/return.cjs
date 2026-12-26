'use strict';
// T-053. Full first-act routes with the original fight and Run. No source edits.
const I=require('./lesson.cjs');
const {B,assert,play,layout,plans,standard,tick,round,end,count}=I;
const {fresh}=require('./lesson-study.cjs');
const type=(id,swap=false)=>B.nodes[swap?({'3A':'5B','5B':'3A'}[id]||id):id].type;
const combat=id=>!!B.enemyInfo[type(id)];
function paths(p=[],next=new B.Run(1).open){
  return next.length?next.flatMap(id=>paths([...p,id],B.nodes[id].next)):[p];
}
const all=paths(),prefixes=[...new Set(all.flatMap(p=>p.map((_,j)=>p.slice(0,j+1).join('/'))))].map(s=>s.split('/'));
const n=(arr,test)=>arr.filter(test).length;
function map(swap=false){
  const t=id=>type(id,swap),rush=id=>t(id)==='rush',times=(p,k)=>n(p,id=>t(id)===k);
  const prep=p=>p.filter(combat).map(t).indexOf('rush');
  const shops=p=>p.filter(id=>t(id)==='shop');
  const repeat=p=>new Set(p.map(t).filter(k=>B.enemyInfo[k]&&times(p,k)>1));
  const first=prefixes.filter(p=>rush(p.at(-1))&&times(p,'rush')===1);
  const has=p=>p.some(rush),prior=p=>p.slice(0,p.findIndex(rush));
  const price=p=>shops(prior(p)).length?'工坊在前':shops(p).length?'工坊在后':'没有工坊';
  return {total:all.length,prefix:count(prefixes.map(p=>p.at(-1))),
    first:count(first.map(prep)),pre:count(all.map(prep)),second:n(all,p=>times(p,'rush')>1),
    chain:count(all.map(p=>[p[4],p[5]].join('/'))),paid:count(all.filter(has).map(price)),
    repeat:count(all.map(p=>[...repeat(p)].join('+')||'none')),shops:count(all.map(p=>shops(p).join('+')||'none')),
    byGate:count(all.filter(has).map(p=>p.find(rush)+' '+price(p))),
    beforeNextShop:n(all,p=>{const i=p.findIndex(rush);return i>=0&&shops(p.slice(i+1)).length}),
    afterTwoShops:n(all,p=>shops(p).length===2)};
}
const mid=all.find(p=>p.slice(0,6).join('')==='1A2A3A4A5A6A');
const hard=all.find(p=>p.slice(0,6).join('')==='1A2A3B4A5A6A');
const fast=all.find(p=>p.slice(0,6).join('')==='1A2B3C4B5B6C');
const pair=partner=>({2:[2,1],[partner]:[4,1]});
function build(name,r){
  if(typeof name==='function')return name(r);
  if(name==='shield')return pair(3);
  if(name==='blade')return pair(1);
  if(name==='gift')return pair(r.gift);
  if(name==='three')return {3:[1,1],2:[2,1],1:[4,1]};
  if(name==='hammer')return {2:[2,4]};
  return layout(name,r);
}
function refine(r,uid,times){
  for(let j=0;j<times;j++)assert(r.refine(uid,'hit'));
}
function journey(path=mid,o={},ts=standard){
  const {seed=71001,swap=false,kit='simple',clocks={},poses={},policies={},early='hit',late='hammer',
    reward='skip',rest='forge',temple='dual'}=o;
  const r=new B.Run(seed);
  r.acquired={};r.offers={};r.bills=[];r.foes=[];r.gift=0;r.giftCard=0;r.marks={};
  for(const id of path){
    assert(r.enter(id),id);
    const kind=type(id,swap);
    if(r.stage==='prep'){
      if(r.opponent.type!==kind){
        assert(swap&&['3A','5B'].includes(id));
        assert.equal(r.opponent.num,B.enemyInfo[kind][0]); // both regular, same reward
        r.opponent=B.enemy(kind);
      }
      const later=r.node.floor>4;
      const usual=!later?'direct':kind==='rush'?(r.gift?'gift':'shield'):'blade';
      const pose=poses[id]||(kit==='simple'?'direct':usual);
      const policy=policies[id]||(kit!=='simple'&&['right','elite'].includes(kind)?'clear':'ready');
      r.foes.push(kind);
      play(r,'base',clocks[id]||ts,policy,q=>build(pose,q));
      const b=r.battles.at(-1);b.foe=kind;b.pose=typeof pose==='string'?pose:'custom';
      if(r.stage==='end')break;
      r.offers[id]=[...r.loot];
      let take=0;
      if(id[0]==='3'){
        if(reward==='field')take=[8,11].find(k=>r.loot.includes(k))||0;
        else if(typeof reward==='number')take=reward;
      }
      assert(r.reward(take));
      if(take){r.gift=r.uid;r.giftCard=take;}
      if(r.stage==='bonus')assert(r.improve(0));
    }else if(kind==='shop'){
      const amount=r.gold,stock=r.shelf.slice();
      if(id==='2A'){
        if(early==='pierce')assert(r.refine(1,'pierce'));
        else if(early!=='hold')refine(r,early==='blade'?1:2,2);
      }else{
        const available=Math.floor(amount/6);
        const h=late==='blade'?0:late==='hammer'?available:Math.min(available,late);
        refine(r,2,h);refine(r,1,available-h);
      }
      r.bills.push({id,amount,stock,left:r.gold,h:r.item(2).hit||0,b:r.item(1).hit||0});
      assert(r.leave());
    }else if(kind==='temple'){
      r.marks[id]=[...r.mark];
      if(temple==='dual')assert(r.replace(0,1)&&r.confirm()&&r.leave());
      else assert(r.improve(0));
    }else if(kind==='rest'){
      const action=id==='3C'?(o.firstRest||'forge'):rest;
      if(action!=='heal'||!r.rest())assert(r.refine(2,'hit'));
    }else assert(r.leave()); // pass optional contracts
  }
  return r;
}
function hook(b){
  if(!b||!['rush','boss'].includes(b.foe))return null;
  const isRush=b.foe==='rush',uid=isRush?2:1;
  const events=b.events,match=e=>e.side===1&&e.uid===uid;
  const ready=events.find(e=>e.type==='ready'&&match(e));
  const ix=events.findIndex(e=>e.type==='fire'&&match(e));
  if(ix<0)return {kind:ready?'held':'notFull'};
  const hit=events[ix];assert(ready&&ready.t<=hit.t);
  const prev=events.slice(0,ix).reverse().find(e=>e.type==='fire'&&e.side===+!isRush);
  const close=prev&&hit.t-prev.t<1e-7;
  let kind;
  if(isRush)kind=close?'direct':'flow';
  else kind=prev&&hit.t-prev.t<=1/B.HZ+1e-8?'afterHit':'other';
  return {kind,ready:tick(ready.t),fire:tick(hit.t),last:prev?tick(prev.t):null};
}
const battle=(r,k)=>r.battles.find(b=>b.foe===k);
function summary(r){
  const rush=battle(r,'rush'),boss=battle(r,'boss');
  return {end:end(r),seen:rush?.node||'-',start:rush?round(rush.start):null,hook:hook(rush)?.kind,
    won:rush?.win,boss:!!boss,finish:hook(boss)?.kind,
    time:round(r.battles.slice(0,rush?r.battles.indexOf(rush):r.battles.length).reduce((t,b)=>t+b.t,0))};
}
function compare(a,b){
  const winner=v=>v==='win'||v==='zero';
  assert.equal(a.length,b.length);
  return count(a.map((s,i)=>(winner(s)?'W':'L')+(winner(b[i])?'W':'L')));
}
function recount(results){
  const seen=results.filter(s=>s.seen!=='-');
  return {runs:results.length,end:count(results.map(s=>s.end)),reach:seen.length,
    hooks:count(seen.map(s=>s.hook)),pass:n(seen,s=>s.won),boss:n(seen,s=>s.boss),
    finish:count(seen.filter(s=>s.boss).map(s=>s.finish)),win:n(seen,s=>['zero','win'].includes(s.end))};
}
if(require.main===module){console.log(JSON.stringify(map()));console.log(JSON.stringify(map(true)))}
module.exports={...I,type,combat,paths,all,prefixes,map,mid,hard,fast,journey,battle,hook,summary,compare,recount,n,fresh};
