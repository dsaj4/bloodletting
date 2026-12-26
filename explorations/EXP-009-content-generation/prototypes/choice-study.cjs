'use strict';
// T-047. Re-enter the whole act for each branch, including sales, prices and node rewards.
const I=require('./choice.cjs');
const {B,assert,trial,plans,roads,pay,spend,standard,brief,round,matrix,end,stat,count,result}=I;
const camp=(hit=false)=>hit?['7A']:[];
function melt(r,uid){
  const item=r.item(uid);
  assert(item);
  if(item.x){
    assert(r.arrange());
    assert(r.move({...item,x:0,y:0}));
    assert(r.recycle(uid)&&r.confirm());
  }else assert(r.recycle(uid));
}
function blood(r){
  assert(r.buy(4));
  assert.equal(B.cards[r.item(r.uid).n].price,12);
  melt(r,r.uid);
}
// First reward passed. Sell loot that has never entered the bottle.
// Seed 39 has no 7-coin resale after 5B. Also run seed 131 as a control.
function fork(k,hit=false,now=1,seed=39){
  const o={road:3,seed,now,hits:camp(hit),reward:r=>r.node.id==='3A'?5:k===8?0:12,later:r=>{
    melt(r,r.acquired['3A']);
    if(k>=9)melt(r,r.acquired['5B']);
    if(k===10){melt(r,1);melt(r,3)}
    spend(r);
    assert.equal(r.item(2).hit,k);
  }};
  if(k===10)o.kits={'8A':{2:[2,4]}};
  return o;
}
function funding(now,n,hit=false,viaBlood=true,seed=131){
  return {road:3,seed,now,hits:camp(hit),later:r=>{
    for(let i=0;i<n;i++){if(i)assert(r.reroll(viaBlood));blood(r)}
    spend(r);
  }};
}
// Keep the first hit at 4.0, omit checks after 7.8 until the chosen time, inclusive of the new click.
function delay(t){
  return [...standard.filter(x=>x<7.99),t,...standard.filter(x=>x>t+1e-7)];
}
const range=xs=>[Math.min(...xs),Math.max(...xs)].map(x=>round(x)+0);
function varied(o,i,different){
  const clocks={};
  if(different)for(const [pos,a,b] of [[2,11,7],[4,19,11],[7,23,5]]){
    clocks[roads[o.road][pos]]=plans[(i*a+b)%plans.length];
  }
  return trial({...o,times:plans[i],clocks});
}
function pairs(a,b,different=false){
  const rows=plans.map((_,i)=>{
    const x=varied(a,i,different),y=varied(b,i,different);
    const u=x.battles.at(-1),v=y.battles.at(-1);
    assert(u.node==='8A'&&v.node==='8A');
    assert.equal(round(x.receipts.at(-2).hp),round(y.receipts.at(-2).hp));
    return [end(x)+'/'+end(y),v.start,v.left-u.left,(u.start-u.left)-(v.start-v.left),y.hero.hp-x.hero.hp];
  });
  return {pairs:count(rows.map(v=>v[0])),start:range(rows.map(v=>v[1])),left:range(rows.map(v=>v[2])),
    saved:range(rows.map(v=>v[3])),higher:rows.filter(v=>v[2]>1e-7).length,
    afterRecharge:range(rows.map(v=>v[4]))};
}
const situations=[[8,1],[9,1],[9,0],[10,1]];
function cases(){
  return situations.map(([k,now])=>[false,true].map(hit=>{
    const r=trial(fork(k,hit,now)),last=r.battles.at(-1),receipt=r.receipts.at(-2);
    assert.equal(receipt.id,'7A');
    assert.equal(last.node,'8A');
    return {k,now,hp:round(receipt.hp),left:receipt.gold,spec:last.spec,
      proof:[round(last.left),round(last.t),result(r.game).shots]};
  }));
}
function report(){
  const paired=[];
  for(let [k,n] of [...situations,[9,2]]){
    const normal=pairs(fork(k,false,n),fork(k,true,n));
    for(const [seed,cross] of [[39,true],[131,false]]){
      const test=pairs(fork(k,false,n,seed),fork(k,true,n,seed),cross);
      assert.deepEqual(normal,test);
    }
    paired.push([k,n,normal]);
  }
  const payments=[];
  for(let n of [0,1,2])for(let conversions of [0,1,2])for(let forge of [false,true]){
    const o=funding(n,conversions,forge);
    const rows=plans.map((_,i)=>varied(o,i,false));
    payments.push([n,conversions,forge,count(rows.map(end)),range(rows.map(r=>r.battles.at(-1).start))]);
  }
  const cash=funding(2,2);
  for(const seed of [39,131]){
    const rows=plans.map((_,i)=>varied({...cash,seed},i,true));
    assert(rows.every(r=>end(r)==='zero'&&round(r.battles.at(-1).start)===66));
  }
  const late=[1,0].map(now=>[now,[8,9.4,9.5,9.6,10].map(t=>[t,...[false,true].map(hit=>{
    const r=trial({...fork(9,hit,now),clocks:{'8A':delay(t)}});
    return [end(r),...brief(r).at(-1).slice(2,4),brief(r).at(-1)[5]];
  })])]);
  const backup=[
    {road:2,policies:{'6B':'clear'}},{road:2,kits:{'6B':'join'}},
    {road:1,later:1},{road:3,now:0},
    {road:3,now:1,reward:r=>r.node.id==='3A'?5:0,later:r=>{
      melt(r,r.acquired['3A']);blood(r);assert(r.reroll(false));blood(r);spend(r)
    }}
  ].map(o=>[stat(matrix(o)),brief(trial(o)).at(-1).slice(1,4)]);
  return {paired,late,payments,backup};
}
if(require.main===module){
  const payload=process.argv.includes('--cases')?cases():report();
  process.stdout.write(JSON.stringify(payload)+'\n');
}
module.exports={...I,camp,melt,blood,fork,funding,delay,varied,pairs,cases,report};
