'use strict';
const J=require('./width.cjs');
const {act,assert,layouts,detail,clocks,first,test,eligible,dist,count,sum,round,fires}=J;
Object.assign(layouts,{split:{2:[2,1],1:[4,1],4:[6,1]},guard:{2:[2,1],3:[4,1],4:[6,1]},stand:{2:[1,1],1:[3,1],4:[5,1,1]},standG:{2:[1,1],3:[3,1],4:[5,1,1]},rise:{2:[2,1],1:[2,2],4:[4,1]},riseG:{2:[2,1],3:[2,2],4:[4,1]}});
function fight(i,{choice='wide',boss='split',wait='line',paid=0,pass=false,sell=false,ts=null,pre='blade',n=5,rests=[]}={}){
  // Wait until releasing 12 L plus the overflow would reach the first rim.
  // Read the actual board, never an enemy clock or a future observation.
  const ops={};
  const prePlan=pre==='lineBlade'?r=>{
    ops['5B']=clocks(i)['5B'].filter(t=>t>=(r.box.w*2+r.hero.extra)/2);
    return layouts.blade;
  }:pre;
  const r=act(i,{choice,boss,rests,pre:prePlan,n:pass?0:n,ops,shop:r=>{
    if(sell)assert(r.recycle(4));
    for(let k=0;k<paid;k++)assert(r.refine(2,'hit'));
    const at=wait==='line'?Math.max(6,(r.box.w*2+r.hero.extra)/2):wait;
    ops['8A']=(ts||clocks(i)['8A']).filter(t=>t>=at);
  }});
  return r;
}
const plans={
  wide:{},twin:{boss:'twin',wait:0},fast:{wait:0},seven:{wait:7},late:{wait:7.5},roll:{boss:'double',wait:0},
  offset:{boss:'offsetB',wait:0},whole:{boss:'merge',wait:0},
  turn:{choice:'cap',boss:'stand',wait:7},rise:{choice:'cap',boss:'rise',wait:7},
  guard:{choice:'cap',boss:'shield',wait:6.6},one:{choice:'cap',boss:'blade',wait:0},
  old:{choice:'cap',boss:'double',wait:0},lift:{choice:'cap',boss:'foldedB',wait:0},
  wGuard:{boss:'guard'},sTwo:{choice:'cap',boss:'blade',wait:0,paid:2},
  sThree:{choice:'cap',boss:'blade',wait:0,paid:3},sFour:{choice:'cap',boss:'blade',wait:0,paid:4},
  sell:{choice:'cap',boss:'blade',wait:0,paid:5,sell:true},
  pass:{choice:'cap',boss:'blade',wait:0,paid:5,pass:true},
  wFive:{boss:'double',wait:0,paid:5}
};
const rows=(arr,o)=>arr.map(i=>{
  const r=fight(i,o),d=detail(r),b=r.report;
  assert.equal(b.node,'8A');
  const sent=fires(b,1);
  const actives=b.events.filter(e=>!e.side&&e.type==='ready'&&e.uid===4);
  return {...d,i,cap:b.spec.max,gold:r.gold,claws:sent.filter(e=>e.uid===4||e.uid===6).length,
    ready:actives.length?round(actives[0].t):null,third:d.packets[2]?.[0],end:b.win?r.hero.hp:0};
});
const med=(a,k)=>dist(a.filter(r=>r[k]!=null),k)[1];
function report(a){
  const w=a.filter(v=>v.win);
  return [a.length,w.length,w.filter(v=>!v.claws).length,w.filter(v=>v.active===2).length,
    ...['time','left','end','gold','taps','sum','ready'].map(k=>med(w,k))];
}
function vs(a,b){
  assert.equal(a.length,b.length);
  const pair=(f,k)=>count(a.map((x,i)=>{
    const y=b[i];assert.equal(x.i,y.i);
    const d=(f(x)-f(y))*k;
    return Math.abs(d)<1e-6?'=':d>0?'W':'L';
  }));
  return {time:pair(v=>v.time,-1),blood:pair(v=>v.left,1),all:pair(v=>v.sum,-1),
    block:pair(v=>v.claws,-1)};
}
function run(arr){
  const subset=eligible(arr),results=Object.fromEntries(Object.entries(plans).map(([k,p])=>[k,rows(subset,p)]));
  const log=x=>console.log(JSON.stringify(x));
  log({total:arr.length,found:subset.length});
  for(const [k,a] of Object.entries(results)){
    log({k,stats:report(a),...(k==='wide'?{byMark:J.by(a,'extra',report)}:
      {vs:vs(results.wide,a)})});
  }
}
if(require.main===module)run(process.argv.includes('--test')?test:first);
module.exports={...J,play:fight,plans,rows,med,report,vs,run};
