'use strict';
const C=require('./timing-pair.cjs');
const {B,assert,arrange,round,ids,seedFor,clocks,drive,P,layouts,shot,summary,cmp,dist,med,count,sum}=C;
const first=ids(3265,3392),test=ids(3393,3776),last=ids(3777,4032);
const batch=()=>process.argv.includes('--last')?last:process.argv.includes('--test')?test:first;
const log=x=>console.log(JSON.stringify(x));
const kits={...P.kits,std:layouts.blade,stdG:layouts.shield,only:{2:[3,1]},stdAll:layouts.three};
const recipe=(id,wait='now',shield=false)=>({id,wait,shield});
const presets={
  all:recipe('all'),guard:recipe('guard'),pair:recipe('pair','seen'),late:recipe('pair','line'),
  arm:recipe('arm','line'),spare:recipe('hshield','line'),bare:recipe('bare'),lone:recipe('lone','line'),
  fast:recipe('hshield'),only:recipe('only'),std:recipe('std'),stdG:recipe('stdG'),stdAll:recipe('stdAll')
};
function select(plan,r){
  if(typeof plan==='function')return select(plan(r),r);
  if(typeof plan==='string'){assert(presets[plan],plan);return presets[plan]}
  return plan;
}
function order(plan,avoid){
  const next=P.order(plan.wait,plan.shield?'shield':'hit');
  return (f,g,used,gs)=>{
    const allow=avoid&&f.foe.shield>0?gs.filter(h=>!h.hit||h.pierce):gs;
    if(!allow.length)return false;
    return next(f,allow[0],used,allow);
  };
}
const pick=(mode,r)=>typeof mode==='function'?mode(r.loot.slice()):r.loot.includes(mode)?mode:0;
function trip(i,opt={}){
  const {pre='all',dam=pre,boss=pre,stop,shop=false,rest='heal',avoid=true,take=0,reward=0,
    bonus=0,pay=0,normal=false,visit=()=>{},before=()=>{},clock=clocks(i)}=opt;
  const r=new B.Run(seedFor(i));r.i=i;r.offers=[];r.buys=[];r.used=[];
  const path=['1A','2B','3C','4B','5B',shop?'6C':'6B','7A','8A'];
  for(const id of path){
    assert(r.enter(id),id);
    if(r.stage==='prep'){
      const plan=select({'1A':'std','5B':pre,'6B':dam,'8A':boss}[id],r);
      const where=plan.where||kits[plan.id];
      assert(where,plan.id);
      arrange(r,where);
      const moves=r.history.length;
      before(r,id);
      assert(r.start());
      drive(r.game,clock[id],plan.fn||order(plan,id==='6B'&&avoid));
      assert(r.settle());
      const b=r.report;b.moves=moves;b.type=r.node.type;b.plan=plan.id;
      r.used.push([id,plan.id,moves]);r.after();
      if(stop===id||r.stage==='end')break;
      const n=pick(id==='5B'?take:id==='6B'?reward:0,r);
      r.offers.push([id,r.loot.slice(),n]);
      assert(r.reward(n));
      if(r.stage==='bonus')assert(r.improve(bonus));
    }else if(id==='2B')assert(r.leave());
    else if(id==='4B'){
      if(normal)assert(r.improve(0));
      else assert(r.replace(1,1)&&r.confirm()&&r.leave());
    }else if(id==='6C'){
      r.buys=r.shelf.slice();
      for(let j=0;j<pay;j++)assert(r.refine(2,'hit'));
      visit(r);
      assert(r.leave());
    }else{
      assert.equal(r.stage,'rest');
      const what=id==='3C'?'heal':rest;
      if(what==='forge')assert(r.refine(2,'hit'));
      else if(what==='stay')assert(r.leave());
      else if(what==='max'||!r.rest()){assert(r.improve(0));if(id==='7A')r.rested='max'}
      if(id==='7A')r.rested||=what;
    }
  }
  return r;
}
function score(r){
  const get=id=>r.battles.find(x=>x.node===id);
  const pre=get('5B'),dam=get('6B'),boss=get('8A'),v=b=>b&&summary(b,r.i);
  const a=v(pre),d=v(dam),z=v(boss),plays=r.battles.slice(1);
  return {i:r.i,node:'act',win:!!z?.win,left:z?.left||0,loss:r.report.win?'win':r.report.node,
    cap:pre.spec.extra+2*B.bottles[pre.spec.bottle].w,pre:a.left,entry:a.end,pass:d?.win,dam:d?.left,
    camp:r.receipts.find(e=>e.id==='7A')?.hp,rested:r.rested,start:z?.start,max:boss?.spec.max,end:z?.end,
    gold:r.gold,taps:sum(plays.map(b=>b.inputs.length)),changes:plays.slice(1).filter(b=>b.moves>0).length,
    first:a.taps,atDam:d?.taps,atBoss:z?.taps,dtime:d?.t,seconds:round(sum(plays.map(b=>b.t)))};
}
const series=(a,opt={})=>a.map(i=>score(trip(i,opt)));
function stat(a,base){
  const win=a.filter(v=>v.win),pass=a.filter(v=>v.pass);
  const ok=(x,k)=>x.length?med(x,k):null;
  return {n:a.length,lost:count(a.map(x=>x.loss)),dam:[pass.length,ok(pass,'dam'),ok(pass,'dtime'),ok(pass,'atDam')],
    finish:['camp','start','left','end','gold','taps','seconds'].map(k=>ok(win,k)),
    more:base&&cmp(a,base),clicks:win.length?dist(win,'taps'):null};
}
const presetsRun={
  shop:{shop:true},shop1:{shop:true,pay:1},shop7:{shop:true,pay:7},
  rush:{avoid:false},all:{},arm:{pre:'arm'},guard:{pre:'guard'},pair:{pre:'pair'},
  late:{pre:'late'},spare:{pre:'spare'},fast:{pre:'fast'},lone:{pre:'lone'},
  std:{normal:true,pre:'std'},stdG:{normal:true,pre:'stdG'},stdAll:{normal:true,pre:'stdAll'}
};
function base(a){
  for(const rest of ['heal','forge']){
    const cmpTo=series(a,{rest});
    for(const [n,o] of Object.entries(presetsRun)){
      const rows=n==='all'?cmpTo:series(a,{...o,rest});
      log({n,rest,data:stat(rows,cmpTo)});
    }
  }
}
if(require.main===module)base(batch());
module.exports={...C,kits,recipe,presets,order,trip,score,series,stat,first,test,last,batch,log,base,presetsRun};
