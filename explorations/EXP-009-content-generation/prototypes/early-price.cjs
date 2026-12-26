'use strict';
const C=require('./early-compare.cjs');
const {assert,round,view,policy,clocks,begin,station,strip,camp,resolve,clone,sell,num,batch,log,buy,report,med,count,stats,tail,finish,score,overview,clean,delta,ids,any,both,shot}=C;
const extraBatch=(last=process.argv.includes('--last'))=>last?ids(41985,42112):ids(41857,41984);
const once=(f,g,used)=>!used?g:false;
const configs={
  plain:{clean:true},save:{side:'zero',clean:true},sale:{},post:{keep:'sell'},later:{side:'late'},
  hold:{keep:true},newShop:{clean:true,blood5:true},old:{clean:true,remove:3,rush:'blade',boss:'blade'},
  dam:{clean:true,node:'3B'},peak:{blood5:true},
  change:{clean:true,rush:'blade',boss:'blade'},bare:{clean:true,rush:'guard'},
  loan:{keep:true,rush:'suited',boss:'suited'},
  bloodBoth:{keep:true,blood5:true}
};
function deal(i,o={}){
  const r=station(i,o.side||'early',o);
  if(r.stage==='end')return strip(r);
  assert(r.stage==='shop');
  if(o.blood5)policy(0,4,true)(r);
  if(o.remove)sell(r,o.remove);
  r.budget=r.gold;
  const levels=o.levels??Math.floor(r.budget/6);
  buy(r,levels);r.purse=r.gold;
  return strip(r);
}
function account(r){
  const result=report(r.report),hits=shot(r.report),opp=shot(r.report,1);
  return {i:r.i,slot:r.initial[4],mark:r.hero.extra,before:r.budget,levels:r.item(2).hit||0,purse:r.purse,
    item:r.hero.items.map(p=>p.n),ready:report(r.third).end,...result,when:hits.map(e=>round(e.t)),
    attack:opp.map(x=>round(x.t)),last:num(opp,e=>e.t>10.01),n:r.hero.max};
}
function spend(r,o={}){
  const z=camp(r,o),v=account(z);
  if(v.node!=='6A'){v.last='failed';v.levels='failed';v.taps='failed'}
  if(o.short)return v;
  v.h=resolve(z,'heal',{boss:o.boss});
  v.f=resolve(z,'forge',{boss:o.boss});
  if(!o.remove)v.b=resolve(z,'heal',{boss:'blade'});
  return v;
}
function row(i,o={}){return spend(deal(i,o),o)}
function list(a,o={}){return a.map(i=>row(i,o))}
function summary(v){
  const live=v.filter(x=>x.w);
  const info=k=>v[0][k]===undefined?undefined:overview(v.map(x=>x[k]));
  return {n:v.length,levels:count(v.map(x=>x.levels)),first:count(v.map(x=>x.taps)),
    extra:count(v.map(x=>x.last)),win:live.length,failed:v.filter(x=>!x.w).map(x=>[x.i,x.node]),mid:['start','t','end','purse','hit'].map(k=>clean(live,k)),
    self:info('h'),forge:info('f'),blade:info('b')};
}
function study(a){
  let early,normal;
  for(const [k,opt] of Object.entries(configs)){
    const v=list(a,opt);
    if(k==='plain')normal=v;
    if(k==='sale')early=v;
    const against=(group,f)=>delta(v.map(f),group.map(f),'hp');
    if(k==='post'){
      const arrivals=xs=>JSON.parse(JSON.stringify(xs.filter(x=>x.node==='6A'),(key,x)=>key==='spend'?undefined:x));
      assert.deepEqual(v.map(x=>x.node),early.map(x=>x.node));
      assert.deepEqual(arrivals(v),arrivals(early));
    }
    log({k,...summary(v),camp:delta(v,normal),rest:against(normal,x=>x.h),single:both(v.map(x=>x.h),v.map(x=>x.f)),
      lateVs:early&&delta(v,early)});
  }
  for(const k of ['plain','sale','dam']){
    const o={...configs[k],short:true};
    const v=list(a,{...o,rushPolicy:once}),base=k==='plain'?normal:k==='sale'?early:list(a,o);
    assert(v.every(x=>x.node!=='6A'||x.taps===1));
    log({k,once:summary(v),vs:delta(v,base),different:num(v,(x)=>x.last>0)});
  }
}
if(require.main===module)study(extraBatch());
module.exports={...C,extraBatch,once,configs,deal,account,spend,row,list,summary};
