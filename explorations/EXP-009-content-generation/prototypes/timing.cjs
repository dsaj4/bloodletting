'use strict';
const C=require('./width-clock.cjs');
const {B,assert,seedFor,clocks,ids,eligible,layouts,round,dist,by,tick,count,sum,arrange}=C;
const first=ids(2497,2752),test=ids(2753,3264);
const route=tail=>['1A','2B','3C','4B',...tail.split(' '),'7A','8A'];
const routes={rush:'5B 6C',elite:'5C 6B',both:'5B 6B',boss:'5B 6C'};
const hit=(f,g)=>f.click(g.id);
const shot=(b,side=0)=>b.events.filter(e=>e.type==='fire'&&e.side===side);
const med=(a,k)=>dist(a,k)[1];
// Input restrictions concern only the first release. All later clocks
// remain intact. Programmatic options are for explicit controls.
function drive(f,ts,policy='now'){
  let fired=false;
  for(const t of ts){
    f.advance(t);
    if(f.done)break;
    const avail=f.me.groups.filter(B.full).sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if(!avail.length)continue;
    const g=avail[0];
    if(typeof policy==='function'){
      const p=policy(f,g,fired,avail);
      if(!p)continue;
      assert(hit(f,p===true?g:p));
    }else{
      if(!fired&&policy==='line'&&f.me.pool+(B.wetCharge(g)?0:g.cap)<f.me.row-1e-8)continue;
      if(!fired&&typeof policy==='number'&&t<policy)continue;
      if(policy==='clear'&&f.foe.shield>0&&!g.pierce&&g.hit>0)continue;
      assert(hit(f,g));
    }
    fired=true;if(f.done)break;
  }
  if(!f.done)f.advance(80);
  assert(f.done);
  return f;
}
function run(i,o={}){
  const {tail=routes.rush,kit='split',how='line',stop='8A',loot=5,pact=false,
    offers={},poses={},policy={},times={},rest={},shop=()=>{},before=()=>{},bonus=0}=o;
  const r=new B.Run(seedFor(i)),ts=clocks(i);
  r.i=i;r.stockTrace=[];r.picks=[];r.temple=[];r.used=[];
  const resolve=(map,id,k,fallback)=>map[id]??map[k]??fallback;
  for(const id of route(tail)){
    assert(r.enter(id),id);
    const type=r.node.type;
    if(r.stage==='prep'){
      const p=resolve(poses,id,type,id==='1A'?'blade':kit);
      const where=typeof p==='string'?layouts[p]:p;
      assert(where);
      arrange(r,where);const moves=r.history.length;
      before(r,id);
      assert(r.start());
      const steps=times[id]??ts[id],rule=resolve(policy,id,type,id==='1A'?'now':how);
      drive(r.game,steps,rule);
      assert(r.settle());
      const b=r.report;b.moves=moves;b.coins=r.gold;b.type=type;
      r.used.push([id,p,typeof rule==='function'?'custom':rule]);
      r.after();
      if(id===stop||r.stage==='end')break;
      const chosen=offers[id]??(id==='1A'?loot:0);
      const n=typeof chosen==='function'?chosen(r.loot.slice()):chosen;
      r.picks.push([id,r.loot.slice(),n]);assert(r.reward(n));
      if(r.stage==='bonus')assert(r.improve(bonus));
    }else if(id==='2B'||id==='5C'){
      if(id==='2B'&&pact)assert(r.pact());else assert(r.leave());
    }else if(id==='4B'){
      r.temple=r.mark.slice();
      assert(r.replace(1,1)&&r.confirm()&&r.leave());
    }else if(type==='shop'){
      r.stockTrace.push([id,r.gold,r.shelf.slice()]);shop(r,id);assert(r.leave());
    }else{
      assert.equal(type,'rest');
      const op=rest[id]||'heal';
      if(op==='keep')assert(r.leave());
      else if(op==='forge')assert(r.refine(2,'hit'));
      else if(!r.rest())assert(r.improve(0));
    }
  }
  return r;
}
function summary(b,i=0){
  const a=shot(b),enemy=shot(b,1);
  return {i,node:b.node,win:b.win,extra:b.spec.extra,start:round(b.start),left:round(b.left),
    end:round(b.left+b.restore),t:round(b.t),taps:a.length,first:a.length?round(a[0].t):null,
    damage:round(sum(enemy.map(e=>e.damage))),block:round(sum(enemy.map(e=>e.blocked))),
    dealt:round(sum(a.map(e=>e.damage))),loss:round(b.start-b.left)};
}
function stats(a){
  const w=a.filter(r=>r.win);
  return [a.length,w.length,...['left','end','t','taps','damage','block'].map(k=>med(w,k))];
}
function cmp(a,b,key='left'){
  assert.equal(a.length,b.length);
  return count(a.map((x,j)=>{
    const y=b[j];assert.equal(x.i,y.i);assert.equal(x.node,y.node);
    if(x.win!==y.win)return x.win?'W':'L';
    if(!x.win)return 'X';
    const d=(x[key]-y[key])*(key==='t'?-1:1);
    return d>1e-7?'W':d< -1e-7?'L':'=';
  }));
}
function sample(i,k,p,type){
  const stop={rush:'5B',elite:'6B',boss:'8A'}[type];
  const r=run(i,{tail:routes[type],poses:{'5B':type==='boss'?'heavyB':k,[stop]:k},
     policy:{'5B':'now',[stop]:p},stop});
  assert.equal(r.report.node,stop);
  return r.report;
}
function compare(arr){
  const batch=eligible(arr);
  const log=v=>console.log(JSON.stringify(v));
  log({range:[arr[0],arr.at(-1)],offered:batch.length,ids:batch});
  for(const k of ['split','guard','double','blade','shield','heavyB','heavy','offsetB'])for(const type of ['rush','elite','boss']){
    const get=p=>batch.map(i=>summary(sample(i,k,p,type),i));
    const a=get('now'),b=get('line');
    log({k,type,now:stats(a),line:stats(b),vs:cmp(a,b),carry:cmp(a,b,'end'),time:cmp(a,b,'t')});
  }
}
if(require.main===module)compare(process.argv.includes('--test')?test:first);
module.exports={...C,first,test,route,routes,hit,shot,med,drive,run,summary,stats,cmp,sample,compare};
