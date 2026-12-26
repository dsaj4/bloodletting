'use strict';
const C=require('./amber.cjs');
const {B,assert,clocks,seedFor,cases,arrange,round,shot,summary,dist,sum,count,med,drive,order,plan,late,together,kits,log}=C;
const cache=new Map();
function prepare(i,options={}){
  const {normal=false,pre='all',keep=0}=options;
  const code=[i,normal,pre,keep].join(':');
  if(!cache.has(code)){
    const r=new B.Run(seedFor(i));
    const fight=(name,k)=>{
      const cfg=typeof k==='string'?C.presets[k]:k;
      const where=cfg.where||kits[cfg.id];
      arrange(r,where);assert(r.start());
      drive(r.game,clocks(i)[name],order(cfg,false));assert(r.settle()&&r.report.win);r.after();
    };
    assert(r.enter('1A'));fight('1A','std');
    r.first=r.loot.slice();
    assert(r.reward(keep));
    assert(r.enter('2B')&&r.leave());assert(r.enter('3C'));
    if(!r.rest())assert(r.improve(0));
    assert(r.enter('4B'));
    if(normal)assert(r.improve(0));else assert(r.replace(1,1)&&r.confirm()&&r.leave());
    assert(r.enter('5B'));fight('5B',pre==='worn'?plan('BHR',r.box.w):(pre==='all'&&normal?'stdAll':pre));
    r.i=i;r.beforeHP=r.hero.hp;r.offer=r.loot.slice();r.pre=summary(r.report,i);
    assert(together(r.offer));
    assert(r.stage==='loot'&&r.open.join()==='6B,6C');
    for(const k of ['game','report','opponent'])delete r[k];
    r.battles=[];cache.set(code,r);
  }
  return Object.assign(Object.create(B.Run.prototype),structuredClone(cache.get(code)));
}
const cfg=(s,r)=>{
  if(typeof s==='function')return cfg(s(r),r);
  if(typeof s!=='string')return s;
  const [key,opts='']=s.split(':');
  const g=plan(key,r.box.w,opts.includes('w')?'line':opts.includes('r')?'read':'now',opts.includes('g'));
  // R is the 5B reward, X the optional item from 1A, 6B or the shop.
  const pos={};for(const [id,v] of Object.entries(g.where)){
    const uid=id==='4'?r.R:id==='5'?r.X:+id;assert(uid&&r.item(uid),[s,id,r.R,r.X].join());
    pos[uid]=v;
  }
  return {...g,where:pos,id:s};
};
function stage(r,id,opt,options){
  const {i}=r,k=cfg(opt,r);
  arrange(r,k.where||kits[k.id]);const moves=r.history.length;
  if(id==='8A'&&options.modify)r.opponent=options.modify(r.opponent);
  assert(r.start());
  drive(r.game,(options.clock||clocks(i))[id],k.fn||order(k,id==='6B'&&options.avoid!==false));
  assert(r.settle());
  const b=r.report;b.moves=moves;b.plan=k.id;
  r.after();return b;
}
const choose=(n,r)=>typeof n==='function'?n(r):n;
function fork(i,n,o={}){
  const r=prepare(i,o),val=choose(n,r);
  assert(r.reward(val));r.R=val?r.uid:0;r.X=o.keep?4:0;r.bag=val;
  r.shop=!!o.shop;r.plan=o.label;
  const prev=r.uid;
  if(r.shop){
    assert(r.enter('6C'));r.startShelf=r.shelf.slice();
    if(o.trade)o.trade(r);
    if(r.uid>prev)r.X=r.uid;
    const pay=o.pay==='max'?Math.floor(r.gold/6):(o.pay||0);
    for(let j=0;j<pay;j++)assert(r.refine(2,'hit'));
    assert(r.leave());
  }else{
    assert(r.enter('6B'));
    const b=stage(r,'6B',o.dam||late,o);r.dam=summary(b,i);
    if(!b.win)return r;
    r.gifts=r.loot.slice();
    const take=choose(o.prize||0,r);
    assert(r.reward(take));if(take)r.X=r.uid;
    assert(r.improve(o.bonus||0));
  }
  assert(r.enter('7A'));r.camp=round(r.hero.hp);
  const rest=choose(o.rest||'heal',r);r.rested=rest;
  if(rest==='forge')assert(r.refine(2,'hit'));
  else if(rest==='hold')assert(r.leave());
  else if(!r.rest()){assert(r.improve(0));r.rested='max'}
  assert(r.enter('8A'));return r;
}
function end(r,o){
  if(r.stage!=='end')stage(r,'8A',o.boss||'BHR',o);
  assert.equal(r.stage,'end');return r;
}
const trip=(i,n,o={})=>end(fork(i,n,o),o);
function score(r){
  const b=r.report,s=summary(b,r.i);
  return {i:r.i,node:'end',win:s.win,left:s.win?s.left:0,taps:r.pre.taps+sum(r.battles.map(b=>b.inputs.length)),
    battle:b.node,dom:r.dam?.left,camp:r.camp,start:s.start,gold:r.gold,time:s.t,end:s.end,
    block:s.block,heal:round(b.me.heal),build:b.plan,n:r.bag,rest:r.rested};
}
const rows=(a,n,o)=>a.map(i=>score(trip(i,n,o)));
const stats=a=>{
  const w=a.filter(v=>v.win);
  return [w.length,...['left','taps','time','start','gold','block','heal'].map(k=>w.length?round(med(w,k)):null)];
};
const high=(a,b)=>a.map((x,j)=>x.win&&!b[j].win||x.win===b[j].win&&x.left>=b[j].left?x:b[j]);
const report=(name,a,base)=>log({name,v:stats(a),cmp:base&&C.cmp(a,base)});
const eligible=(a,x)=>a.filter(i=>prepare(i).first.includes(x));
module.exports={...C,prepare,eligible,cfg,stage,fork,end,trip,score,rows,stats,high,report};
