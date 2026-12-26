'use strict';
const {all,mid,hard,fast,prefixes,plans,fresh,type,combat,summary,n,journey,hook,round,battle,end,count,compare,assert,tick,B}=require('./return.cjs');
const wins=r=>r.report.win;
const rushes=r=>r.battles.filter(b=>b.foe==='rush');
function profile(p,ts,seed,o={}){
  const r=journey(p,{kit:'pair',rest:'heal',seed,...o},ts);
  const start=summary(r),seen=rushes(r),boss=battle(r,'boss');
  const flow=seen.some(b=>hook(b).kind==='flow');
  const result={...start,done:wins(r),second:seen.length===2,both:seen.length===2&&flow,
    crossed:flow,through:flow&&!!boss,bothFlow:false,which:p[4]+p[5],idx:all.indexOf(p)};
  if(flow&&boss&&hook(boss).kind==='other'){
    // A separate check for the relevant loadout. The boss attacks our life,
    // unlike rush, whose right blade is triggered by his own life.
    assert(!boss.me.absorbed&&!boss.me.heal&&!boss.me.overflow);
    const h=hook(boss),fired=boss.events.find(e=>e.type==='fire'&&e.side&&e.uid===1);
    const prior=boss.events.filter(e=>e.type==='fire'&&e.side&&e.t<fired.t);
    const taken=prior.reduce((z,e)=>z+e.damage,0);
    const at=k=>boss.start-taken-k/B.HZ*2.4;
    assert.equal(boss.spec.heart,1);assert.equal(h.ready,240);
    assert(h.last===null||h.fire>h.last+1);
    assert(at(h.fire-1)>5+1e-8&&at(h.fire)<=5+1e-8);
    result.bothFlow=true;
  }
  return result;
}
function tab(rows){
  const v=['yes','won','rushed','pass','flow','bossAfterFlow','doubleFlow','twice','twiceWin'];
  const stats=[rows.length,n(rows,x=>x.done),n(rows,x=>x.seen!=='-'),n(rows,x=>x.won),
    n(rows,x=>x.crossed),n(rows,x=>x.through),n(rows,x=>x.bothFlow),n(rows,x=>x.second),n(rows,x=>x.second&&x.done)];
  return Object.fromEntries(v.map((k,i)=>[k,stats[i]]));
}
function sets({seed=71001,kit='pair',rest='heal',swap=false,ts=plans}={}){
  return all.flatMap(p=>ts.map(t=>profile(p,t,seed,{kit,rest,swap})));
}
function byLine(rows){
  return Object.fromEntries([...new Set(rows.map(r=>r.which))].map(k=>[k,tab(rows.filter(r=>r.which===k))]));
}
function prefixStats(rows,swap=false){
  // A shared prefix is computed with one representative continuation.
  const pre=prefixes.filter(p=>type(p.at(-1),swap)==='rush'&&
    !p.slice(0,-1).some(id=>type(id,swap)==='rush'));
  const indices=pre.map(p=>all.findIndex(q=>p.every((id,i)=>q[i]===id)));
  const uniq=rows.filter(r=>indices.includes(r.idx));
  const items=pre.map((p,i)=>{
    const a=uniq.filter(x=>x.idx===indices[i]),s=a.filter(x=>x.seen!=='-');
    return [p.join(''),p.filter(combat).length-1,s.length,n(s,x=>x.won),n(s,x=>x.crossed),
      s.length?[Math.min(...s.map(x=>x.time)),Math.max(...s.map(x=>x.time))]:[]];
  });
  return {reached:n(uniq,x=>x.seen!=='-'),out:count(uniq.map(x=>x.seen==='-'?x.end:'reach')),items};
}
function main(){
  const seed=process.argv.includes('--other')?71000:71001;
  const regular=sets({seed}),swap=sets({seed,swap:true}),simple=sets({seed,kit:'simple'});
  const changed=compare(regular.map(x=>x.end),swap.map(x=>x.end));
  console.log(JSON.stringify({seed,regular:tab(regular),swap:tab(swap),simple:tab(simple),changed}));
  console.log(JSON.stringify({normal:byLine(regular),experiment:byLine(swap)}));
  console.log(JSON.stringify({paired:prefixStats(regular),fixed:prefixStats(simple),swapped:prefixStats(swap,true)}));
  const diffs=all.map((p,i)=>{
    const filter=r=>r.idx===i;
    const a=regular.filter(filter),b=swap.filter(filter);
    return [i,compare(a.map(x=>x.end),b.map(x=>x.end)),n(a,v=>v.bothFlow),n(b,v=>v.second),n(b,v=>v.both)];
  });
  console.log(JSON.stringify(diffs.filter(([i,x,y,z])=>x.WL||x.LW||y||z)));
}
if(require.main===module)main();
module.exports={sets,profile,tab,byLine,prefixStats,rushes};
