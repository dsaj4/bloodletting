'use strict';
// T-054. Always enter the real map and settle actual fights. An order can
// choose a known route, never a future outcome, seed, mark or combat clock.
const {B,assert,plans,standard,round,arrange,count}=require('./journey.cjs');
const {all}=require('./return.cjs');
const base=16;
assert.equal(all[base].join(''),'1A2B3C4B5B6C7A8A');
const kits={
  initial:{1:[3,5],2:[2,3],3:[4,2]},
  one:{1:[4,3],2:[2,3],3:[4,2]},
  hammer:{2:[2,4]},blade:{1:[4,1],2:[2,1]},shield:{2:[2,1],3:[4,1]},
  three:{1:[4,1],2:[2,1],3:[1,1]},
  direct:{1:[1,5],2:[2,3],3:[4,2]},corner:{1:[1,1],2:[2,3],3:[5,1]}
};
const seedFor=i=>(Math.imul(i,0x9e3779b1)+54000)>>>0;
const ids=(lo=1,hi=64)=>Array.from({length:hi-lo+1},(_,j)=>lo+j);
const sum=x=>x.reduce((a,b)=>a+b,0);
const tick=t=>Math.round(t*B.HZ);
const group=(x,k)=>Object.groupBy(x,typeof k==='function'?k:e=>e[k]);
const freq=(x,k)=>count(x.map(e=>e[k]));
const by=(x,k,f)=>Object.fromEntries(Object.entries(group(x,k)).map(([v,a])=>[v,f(a)]));
const compare=(a,b)=>{
  assert.equal(a.length,b.length);
  return count(a.map((row,i)=>(row.win?'W':'L')+(b[i].win?'W':'L')));
};
function fight(r,kit,times,policy,miss){
  const where=typeof kit==='string'?kits[kit]:kit;
  assert(where,'unknown layout '+kit);
  if(kit==='one'&&r.item(1).x===3&&r.item(1).y===5){
    assert(r.move({...r.item(1),x:4,y:3}));
  }
  arrange(r,where);
  const moves=r.history.length;
  assert(r.start());
  const f=r.game;
  let skipped=false;
  for(const t of typeof times==='function'?times(f):times){
    f.advance(t);
    if(f.done)break;
    const g=f.me.groups.filter(e=>B.full(e)&&!(policy==='wait'&&e.hit&&!e.pierce&&f.foe.shield>0))
      .sort((a,b)=>b.hit-a.hit||a.id-b.id)[0];
    if(!g)continue;
    // A missed opportunity means not clicking at one eligible inspection.
    if(!skipped&&miss===f.inputs.length+1){skipped=true;continue}
    assert(f.click(g.id));
    if(f.done)break;
  }
  assert(f.done&&r.settle());
  const b=r.report;
  Object.assign(b,{kit,policy,moves,skipped});
  r.after();
}
function go(o={},ts=standard){
  const {seed=71001,path=base,kit='hammer',poses={},pay={},rewards={},rests={},clocks={},policies={},miss={}}=o;
  const r=new B.Run(seed);
  const route=Number.isInteger(path)?all[path]:path;
  r.log={};r.paid=0;r.takes={};
  for(const id of route){
    assert(r.enter(id));
    const k=r.node.type,l=r.log[id]={k,hp:round(r.hero.hp),max:r.hero.max,cash:r.gold};
    if(r.stage==='prep'){
      const active=poses[id]||poses[k]||kit;
      const pos=typeof active==='function'?active(r):active;
      fight(r,pos,clocks[id]||ts,policies[id]||policies[k]||o.policy||'ready',miss[id]);
      if(r.stage==='end')break;
      l.offer=r.loot.slice();
      const rule=rewards[id]||0;
      const pick=typeof rule==='function'?rule(l.offer.slice()):rule;
      l.pick=pick;
      assert(r.reward(pick));
      if(pick)r.takes[id]=r.uid;
      if(r.stage==='bonus')assert(r.improve(0));
    }else if(k==='temple'){
      l.mark=r.mark.slice();
      const heart=typeof o.heart==='function'?o.heart(l.mark.slice()):o.heart;
      if(heart)assert(r.replace(0,heart)&&r.confirm()&&r.leave());
      else assert(r.improve(0));
    }else if(k==='rest'){
      const rule=rests[id]||o.rest||'heal';
      const action=typeof rule==='function'?rule(r):rule;
      if(action==='forge')assert(r.refine(2,'hit'));
      else if(action!=='heal'||!r.rest())assert(r.improve(0));
    }else if(k==='shop'){
      l.stock=r.shelf.slice();
      const action=pay[id]??o.spend??0;
      if(typeof action==='function')action(r);
      else if(action==='pierce')assert(r.refine(2,'pierce'));
      else{
        const amount=action==='all'?Math.floor(r.gold/6):action;
        for(let j=0;j<amount;j++)assert(r.refine(2,'hit'));
      }
      l.fee=l.cash-r.gold;r.paid+=l.fee;
      assert(r.leave());
    }else if(o.pact===id){assert(r.pact());r.takes[id]=r.uid}
    else assert(r.leave());
  }
  assert.equal(r.stage,'end');
  assert(!r.report.win||r.report.node==='8A');
  return r;
}
function score(r){
  const bs=r.battles,y=r.report;
  return {stop:y.win?'W':y.node,win:y.win,at:bs.length,time:round(sum(bs.map(v=>v.t))),
    taps:sum(bs.map(v=>v.inputs.length)),moves:sum(bs.map(v=>v.moves)),later:sum(bs.slice(1).map(v=>v.moves)),
    low:round(Math.min(...bs.map(v=>v.left))),left:round(y.left),gold:r.gold,spent:r.paid,max:r.hero.max,
    missed:bs.some(v=>v.skipped),attacks:sum(bs.map(b=>b.events.filter(v=>v.type==='fire'&&v.side).length))};
}
const batch=(o={},times=plans)=>times.map((t,i)=>score(go(typeof o==='function'?o(i):o,t)));
const dist=(a,k)=>{
  const x=a.map(v=>v[k]).sort((u,v)=>u-v);
  return !x.length?[]:[x[0],round((x[(x.length-1)>>1]+x[x.length>>1])/2),x.at(-1)];
};
function stats(a){
  const w=a.filter(v=>v.win);
  return {win:w.length,n:a.length,stop:freq(a,'stop'),
    ...Object.fromEntries(['time','taps','moves','left','low','gold'].map(k=>[k,dist(w,k)]))};
}
function opening(){
  for(const kit of Object.keys(kits)){
    const a=batch({kit});
    assert(a.every(v=>!v.later));
    console.log(kit,JSON.stringify(stats(a)));
  }
}
if(require.main===module)opening();
module.exports={B,assert,plans,standard,round,arrange,count,all,base,kits,seedFor,ids,sum,tick,group,freq,by,compare,fight,go,score,batch,dist,stats};
