'use strict';
const {B,assert,plans,count,route,state,ids,choices,cards,offers,config,wins,rank}=require('./slots.cjs');
const {runSet}=require('./journey.cjs');
const choose3=n=>n<3?0:n*(n-1)*(n-2)/6;
function hit(pool,n){return [choose3(pool)-choose3(pool-n),choose3(pool)]}
function allTriples(){
  return cards.flatMap(a=>cards.filter(b=>b>a).flatMap(b=>cards.filter(c=>c>b).map(c=>[a,b,c])));
}
function pick(items,method){
  const order=method==='always' ? [] : method==='one'?[8]:method==='three'?[8,2,11]:[8,2,11,6,4];
  const n=order.find(x=>items.includes(x))||0;
  return {n,o:({0:'PPP',8:'FFF',2:'FPF',11:'FPF',6:'PPF',4:'FPF'})[n]};
}
function supply(both){
  const triples=allTriples();
  const actual=Array.from({length:4096},(_,s)=>offers(s));
  const selections=Object.fromEntries(['always','one','three','reserve'].map(m=>{
    const pass=({offered,bonus})=>{
      const {n,o}=pick(offered,m);
      return wins(both[+bonus][n||9][o]);
    };
    const raw=actual.map(pass);
    const fixed=triples.map(offered=>pass({offered,bonus:false}));
    return [m,{actual:count(raw),total:raw.reduce((a,b)=>a+b,0),theory:count(fixed)}];
  }));
  return {robust:cards.filter(n=>rank(both[0][n])[1]===64),
    classes:count(actual.map(r=>(r.bonus?'60/':'54/')+
      (r.offered.includes(8)?'fang':r.offered.some(n=>[2,11].includes(n))?'swap':
       r.offered.some(n=>[4,6].includes(n))?'other':'none'))),
    thresholds:[64,63,60,58,55].map(x=>{
      const n=cards.filter(k=>rank(both[0][k])[1]>=x).length;
      return [x,n,...hit(cards.length,n)];
    }),selections};
}
// Same seed for early and late acquisition. Skip the opposite reward in each branch.
function delay(n,phase,order){
  const seed=({2:2,8:3,11:29,6:134,4:33})[n];
  const opts=config(n,order,false,seed);
  if(phase==='early')return opts;
  assert(order[0]==='P'&&(phase==='middle'||order[1]==='P'));
  opts.early=0;opts[phase]=n;
  for(const k of Object.keys(opts.edit))opts.edit[k]=(r,p)=>({...p,[r.acquired[phase]]:[4,4]});
  return opts;
}
function dateTest(){
  return [[2,'FPF'],[8,'FFF'],[11,'FPF'],[6,'PPF'],[4,'FPF']].map(([n,best])=>{
    const go=(phase,o)=>{
      const cfg=delay(n,phase,o),xs=runSet(cfg);
      return [o,count(xs)];
    };
    const matches=['PPF','PFF'].map(o=>{
      const a=go('middle',o);
      assert.deepEqual(a,go('early',o));
      if(o==='PPF'&&[8,11].includes(n))assert.deepEqual(a,go('late',o));
      return a;
    });
    return [n,go('early',best),...matches];
  });
}
// Compare the table lookup with an end-to-end run; no use of the actual mark in the pick.
function validate(both){
  for(let s=0;s<96;s++){
    const {offered,bonus}=offers(s);
    const {n,o}=pick(offered,'reserve');
    const cfg=n?config(n,o,bonus,s):{seed:s,via:'5B',temple:'split',kit:Object.fromEntries(ids.map(k=>[k,'pierce']))};
    const i=(s*23)%64;
    const r=route({...cfg,times:plans[i]});
    assert.deepEqual(r.log.early,offered);assert.equal(r.log.mark[0]===1,bonus);
    assert.equal(both[+bonus][n||9][o][i],state(r)==='win'?'W':state(r)[0]);
  }
}
if(require.main===module){
  console.log('same offer later',JSON.stringify(dateTest()));
  console.log('draws',[[12,1],[12,2],[12,3],[14,3],[14,4],[14,5]].map(([n,k])=>hit(n,k)));
}
module.exports={supply,allTriples,hit,pick,delay,dateTest,validate};
