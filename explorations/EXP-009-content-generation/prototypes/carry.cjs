'use strict';
// T-055. Only source() is a played first act. A new Run stores a lab copy.
// Its open list is explicitly chosen by the comparison, never by a live map.
const H=require('./habit-check.cjs');
const {B,assert,all,round,ids,makeTimes,seedFor,run,fight,count,sum,dist,by,compare,kits}=H;
const explore=ids(513,576),test=ids(577,704);
const settings={
  bank:{kit:'blade'},early:{kit:'blade',pay:{'6C':5}},
  detour:{kit:'blade',path:17},fang:{kit:'blade',rewards:{'1A':a=>a.includes(8)?8:0}}
};
const stops={left:'1A',right:'1B',rush:'5B',elite:'3B',shop:'2A',temple:'4A'};
const foes=['left','right','rush','elite'];
const pairs=foes.flatMap(x=>foes.filter(y=>x!==y).map(y=>[x,y]));
const pool=new Map(),timers=new Map();
const stamp=r=>({hp:round(r.hero.hp),max:r.hero.max,gold:r.gold,hit:r.item(2).hit||0,heart:r.hero.heart,
  bottle:r.hero.bottle,extra:r.hero.extra,bag:r.stash.map(p=>p.n)});
function source(i,name){
  const key=i+'-'+name;
  if(pool.has(key))return pool.get(key);
  const r=run(i,settings[name]);
  if(name==='fang'&&!r.takes['1A']){pool.set(key,null);return null}
  const b=r.report;
  if(!b.win||b.node!=='8A')throw Error('First act stopped '+key+' at '+b.node);
  assert.equal(r.stage,'end');assert.equal(b.cash,0);
  assert(Math.abs(r.hero.hp-Math.min(b.left+b.spec.max*B.config.recharge,b.spec.max))<1e-7);
  const s={i,name,seed:r.seed,hero:structuredClone(r.hero),uid:r.uid,gold:r.gold,paid:r.paid,
    first:r.log['1A'].offer,history:r.receipts,left:b.left,restore:b.restore,time:sum(r.battles.map(v=>v.t)),
    state:stamp(r),last:b,firstBoss:r.log['8A']};
  pool.set(key,s);return s;
}
const list=(arr,k)=>arr.map(i=>source(i,k)).filter(Boolean);
const trialSeed=i=>(Math.imul(i,0x85ebca6b)+55000)>>>0;
function visit(r,k){
  assert.equal(r.stage,'map');
  r.open=[stops[k]];
  assert(r.enter(stops[k]));assert.equal(r.node.type,k);
}
function restore(r,s,rate){
  assert(rate>=0&&rate<=1);
  r.hero.hp=Math.min(s.left+s.hero.max*rate,s.hero.max);
  if(rate===B.config.recharge)assert.equal(r.hero.hp,s.hero.hp);
}
function start(s,{rate=.55,change='same',future=trialSeed(s.i)}={}){
  const r=new B.Run(future);
  r.hero=structuredClone(s.hero);r.uid=s.uid;r.gold=s.gold;
  restore(r,s,rate);
  r.pre=stamp(r);r.probes=[];r.bills=[];
  if(change!=='same'){
    const [axis,kind]=({dual:[0,1],slow:[0,2],wide:[1,1],narrow:[1,2]})[change];
    visit(r,'temple');r.marked=r.mark.slice();
    assert(r.replace(axis,kind)&&r.confirm()&&r.leave());
  }
  r.initial=stamp(r);
  return r;
}
function shop(r,order){
  visit(r,'shop');
  const before=stamp(r),stock=r.shelf.slice();
  if(typeof order==='function')order(r);
  else{
    const n=order==='match'?Math.max(0,5-(r.item(2).hit||0)):order==='all'?Math.floor(r.gold/6):order;
    for(let j=0;j<n;j++)assert(r.refine(2,'hit'));
  }
  assert(r.leave());
  r.bills.push({before,stock,after:stamp(r)});
}
function place(r,kit){
  if(typeof kit==='object')return kit;
  if(kit==='fang'){
    const p=r.hero.items.find(x=>x.n===8);assert(p);
    return r.box.w===3?{2:[1,1],[p.uid]:[3,1]}:{2:[2,1],[p.uid]:[4,1]};
  }
  if(r.box.w===3&&['blade','shield'].includes(kit))return {2:[1,1],[kit==='blade'?1:3]:[3,1]};
  return kit;
}
function times(i,step){
  const k=i+'/'+step;
  if(!timers.has(k))timers.set(k,makeTimes(i,9+step));
  return timers.get(k);
}
function probe(s,line=['left','elite'],o={}){
  const r=start(s,o);
  for(const [j,k] of line.entries()){
    if(o.at===j)shop(r,o.order??'match');
    visit(r,k);
    const rule=o.kits?.[j]||o.kit||'blade';
    const kit=typeof rule==='function'?rule(r,k):rule;
    const before=stamp(r);
    fight(r,place(r,kit),o.clocks?.[j]||times(s.i,j),o.policy||'ready');
    const b=r.report;
    if(b.win){
      assert(r.reward(0));
      if(r.stage==='bonus')assert(r.improve(0));
    }
    r.probes.push({k,kit,before,win:b.win,time:round(b.t),left:round(b.left),taps:b.inputs.length,
      restore:round(b.restore),after:stamp(r),wet:b.events.filter(e=>e.type==='fire'&&!e.side&&e.wet).length});
    if(!b.win)break;
  }
  if(r.report.win&&o.at===line.length)shop(r,o.order??'match');
  return r;
}
const result=r=>({win:r.report.win,stop:r.report.win?'W':r.probes.length===1?'1':'2',
  left:round(r.report.left),time:round(sum(r.battles.map(b=>b.t))),taps:sum(r.battles.map(b=>b.inputs.length)),
  first:round(r.battles[0].left),gold:r.gold});
const series=(samples,p,o)=>samples.map(s=>result(probe(s,p,o)));
function tab(a){
  const win=a.filter(s=>s.win);
  return [a.length,win.length,dist(win,'left'),dist(win,'time'),dist(win,'gold')];
}
function ledger(arr){
  for(const k of Object.keys(settings)){
    const a=list(arr,k);
    for(const s of a){
      const base=source(s.i,'bank');
      assert.deepEqual(s.first,base.first);
      if(k==='early')assert.deepEqual(s.history.slice(0,6),base.history.slice(0,6));
      if(k==='detour')assert.deepEqual(s.history.slice(0,4),base.history.slice(0,4));
      if(k==='fang')assert.deepEqual(s.last.events,base.last.events);
    }
    const toFull=a.map(s=>({ratio:round(100*(1-s.left/s.hero.max)),settled:s.state.hp,cap:s.hero.max}));
    console.log(JSON.stringify({name:k,n:a.length,left:dist(a,'left'),restored:dist(toFull,'settled'),
      target:dist(toFull,'ratio'),max:count(toFull.map(s=>s.cap)),cash:count(a.map(s=>s.gold)),ms:dist(a,'time'),
      full:[.55,.75,1].map(rate=>a.filter(s=>s.left+s.hero.max*rate>=s.hero.max-1e-7).length)}));
  }
}
if(require.main===module)ledger(process.argv.includes('--test')?test:explore);
module.exports={...H,explore,test,settings,stops,foes,pairs,stamp,source,list,trialSeed,visit,restore,start,shop,place,times,probe,result,series,tab,ledger};
