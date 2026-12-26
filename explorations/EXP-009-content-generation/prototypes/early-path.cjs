'use strict';
const C=require('./early-trade.cjs');
const {B,log,assert,round,clocks,count,buy,report,clone,begin,combine,fight,med,clean,num,batch,sell,policy,view,stats,weak,shot}=C;
const ready=(r,key='all')=>key==='suited'?({8:'withG',9:'withB',10:'withG',11:'withB'}[r.item(4).n]):key;
function tail(r,o={}){
  if(r.stage==='end')return r;
  const shop=r.stage==='shop';
  if(shop){
    if(o.extra)o.extra(r);assert(r.leave());
  }else{
    const b=fight(r,'5B',ready(r,o.rush),'now',o.ts5);
    if(!b.win)return r;
    r.pick5=r.loot.slice();assert(r.reward(o.gift?o.gift(r):0));
  }
  if(o.skip){
    assert(!shop&&r.enter('6C'));
    r.newShelf=r.shelf.slice();r.before=r.gold;
    if(o.extra)o.extra(r);assert(r.leave());
  }else if(o.dam||!shop){
    const b=fight(r,'6B',ready(r,o.dam||'all'),o.gate??8,o.ts6);
    if(!b.win)return r;
    r.pick6=r.loot.slice();assert(r.reward(o.bonus?o.bonus(r):0));assert(r.improve(0));
  }else{
    const b=fight(r,'6A',ready(r,o.rush),o.rushPolicy||'now',o.ts6);
    if(!b.win)return r;
    r.pick6=r.loot.slice();assert(r.reward(0));
  }
  assert(r.enter('7A'));r.camp=round(r.hero.hp);
  if(o.stop7)return r;
  return finish(r,o);
}
function finish(r,o={}){
  if(o.forge)assert(r.refine(2,'hit'));
  else if(o.max||!r.rest())assert(r.improve(0));
  fight(r,'8A',ready(r,o.boss),'now',o.ts8);
  assert.equal(r.stage,'end');return r;
}
function trip(i,o={}){
  const r=begin(i,o);
  return tail(r,o);
}
function score(r){
  const b=r.report,s=report(b);
  return {i:r.i,pass:b.node==='8A'&&s.w,...s,spend:r.opening,gold:r.gold,camp:r.camp,arrive:round(r.third.left+r.third.restore),max:r.hero.max,
    uses:r.battles.reduce((a,x)=>a+x.inputs.length,0)};
}
const rows=(a,o={})=>a.map(i=>score(trip(i,o)));
const overview=v=>{
  const live=v.filter(x=>x.pass);
  return {n:v.length,w:live.length,stop:count(v.filter(x=>!x.pass).map(x=>x.node)),mid:['arrive','camp','hp','end','gold','uses'].map(k=>clean(live,k)),full:num(live,x=>x.end===x.max)};
};
function scan(a){
 for(const node of ['3A','3B'])for(const detour of [true,false]){
  for(const [id,plan] of Object.entries({
    guard:{how:'guard'},blade:{how:'blade'},free:{how:'all'},loan:{how:'guard',pay:'blood'},
    active:{how:'guard',pay:'blood',rush:'suited',boss:'suited'},bond:{how:'guard',pay:policy(0,4,true)}
  })){
    const compare=[];
    for(const pay of [0,1,2]){
      const opt={node,detour,...plan,forge:true};
      opt.pay=r=>{buy(r,plan.pay);buy(r,pay)};
      const runs=rows(a,opt);compare.push(overview(runs));
    }
    log({node,detour,id,compare});
  }
 }
}
if(require.main===module)scan(batch());
module.exports={...C,ready,tail,finish,trip,score,rows,overview};
