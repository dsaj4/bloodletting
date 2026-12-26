'use strict';
// No scene is entered out of order in act(). The only post-act replays
// are isolated in separate files. All coordinates are bottom-left based.
const J=require('./habit-check.cjs');
const {B,assert,seedFor,clocks,ids,kits,fight,round,dist,count,sum,all,arrange}=J;
const first=ids(1601,1728),test=ids(1729,1984);
const route=all[16];
assert.equal(route.join(),'1A,2B,3C,4B,5B,6C,7A,8A');
const layouts={
  twin:{2:[1,1],1:[3,1],3:[5,1],4:[6,1]},
  offset:{2:[1,1],4:[3,1],3:[6,1],1:[7,1]},
  offsetB:{2:[1,1],3:[3,1],1:[4,1],4:[6,1]},
  merge:{2:[1,1],4:[3,1],1:[5,1],3:[6,1]},
  frame:{2:[1,1],4:[3,1],1:[5,1],3:[4,2]},
  fold:{2:[1,1],1:[1,2],3:[5,2],4:[4,1]},
  lift:{2:[1,1],1:[3,1],3:[5,3],4:[5,1,1]},
  liftB:{2:[1,1],3:[3,1],1:[5,3],4:[5,1,1]},
  shelf:{2:[1,1],4:[3,1],1:[1,2],3:[2,2]},
  foldedOffset:{2:[1,1],4:[2,2],1:[5,1],3:[5,2]},
  foldedB:{2:[1,1],3:[3,1],1:[1,2],4:[5,1,1]},
  double:{2:[1,1],4:[3,1]},
  heavy:{2:[1,1],4:[3,1],3:[5,1]},
  heavyB:{2:[1,1],4:[3,1],1:[5,1]},
  ...kits
};
const wide=['twin','offset','offsetB','merge','double','heavy','heavyB','blade','shield','three'];
const standard=['frame','fold','lift','liftB','shelf','foldedOffset','foldedB','double','heavy','heavyB','blade','shield','three'];
const samples=new Map();
function offer(i){
  if(!samples.has(i)){
    const r=new B.Run(seedFor(i));assert(r.enter('1A'));fight(r,kits.blade,clocks(i)['1A'],'ready');
    assert(r.report.win);
    samples.set(i,r.loot.slice());
  }
  return samples.get(i);
}
const eligible=(arr,n=5)=>arr.filter(i=>offer(i).includes(n));
function act(i,{n=5,choice='wide',pre='blade',boss='shield',shop,second=0,pact=false,rests=[],policy='ready',initial='blade',custom,ops}={}){
  const r=new B.Run(seedFor(i)),ts=clocks(i);
  r.runId=i;r.picks=[];r.limits={};r.entry=[];r.choice=choice;
  for(const id of route){
    assert(r.enter(id));
    if(r.stage==='prep'){
      const k=id==='1A'?initial:id==='5B'?pre:boss;
      const plan=typeof k==='function'?k(r):typeof k==='string'?layouts[k]:k;
      assert(plan);
      r.entry.push({id,hp:round(r.hero.hp),cap:r.hero.max,coins:r.gold});
      if(id!=='1A'&&custom)custom(r,plan,ts[id],id);
      else fight(r,plan,ops?.[id]??ts[id],policy);
      if(r.stage==='end')break;
      const loot=r.loot.slice(),get=id==='1A'?n:typeof second==='function'?second(loot):second;
      assert(!get||loot.includes(get));
      r.picks.push([id,loot,get]);assert(r.reward(get));
    }else if(id==='2B'){
      if(pact)assert(r.pact());else assert(r.leave());
    }else if(id==='4B'){
      r.marks=r.mark.slice();
      if(choice==='wide'||choice==='narrow'||choice==='dual'||choice==='slow'){
        assert(r.replace(...({wide:[1,1],narrow:[1,2],dual:[0,1],slow:[0,2]})[choice]));
        assert(r.confirm()&&r.leave());
      }else assert(r.improve(choice==='extra'?1:0));
    }else if(id==='6C'){
      r.stock6=r.shelf.slice();if(shop)shop(r);assert(r.leave());
    }else if(rests.includes(id))assert(r.refine(2,'hit'));
    else if(!r.rest())assert(r.improve(0));
  }
  assert.equal(r.stage,'end');
  return r;
}
const fires=(b,side=0)=>b.events.filter(e=>e.type==='fire'&&e.side===side);
const total=(r,k)=>sum(r.battles.map(b=>b[k]));
function detail(r){
  const b=r.report,fs=fires(b),enemy=fires(b,1);
  const packets=fs.map(f=>[round(f.t),f.uid,f.damage,f.shield,f.wet,round(f.pool)]);
  return {win:b.win,at:b.node,time:round(b.t),left:round(b.left),hp:round(r.hero.hp),active:new Set(fs.map(f=>f.uid)).size,
    taps:fs.length,first:fs[0]?round(fs[0].t):null,second:fs[1]?round(fs[1].t):null,packets,extra:r.hero.extra,
    hits:enemy.filter(e=>e.damage>0).length,damage:round(sum(enemy.map(e=>e.damage))),sum:round(total(r,'t'))};
}
function stats(a){
  const w=a.filter(x=>x.win),mid=(list,k)=>dist(list,k)[1];
  return {n:a.length,w:w.length,lost:count(a.filter(x=>!x.win).map(x=>x.at)),
    two:a.filter(x=>x.active>1).length,first:mid(a.filter(x=>x.first!=null),'first'),
    second:mid(a.filter(x=>x.second!=null),'second'),time:mid(w,'time'),left:mid(w,'left'),taps:mid(w,'taps'),damage:mid(w,'damage')};
}
const compact=q=>[q.w,q.two,q.first,q.second,q.time,q.left,q.taps,q.damage];
function runs(arr,n=5){
  const pick=eligible(arr,n);
  console.log(JSON.stringify({n,found:pick.length,ids:pick}));
  for(const choice of ['wide','cap','extra']){
    const ret={choice};
    for(const boss of (choice==='wide'?wide:standard)){
      const rows=pick.map(i=>detail(act(i,{n,choice,boss})));
      ret[boss]=compact(stats(rows));
    }
    console.log(JSON.stringify(ret));
  }
}
if(require.main===module)runs(process.argv.includes('--test')?test:first,Number(process.argv.find(x=>/^\d+$/.test(x))||5));
module.exports={...J,first,test,route,layouts,wide,standard,offer,eligible,act,fires,detail,stats,compact,runs};
