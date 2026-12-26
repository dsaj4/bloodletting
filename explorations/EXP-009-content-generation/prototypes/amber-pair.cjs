'use strict';
const C=require('./amber-route.cjs');
const {B,log,assert,round,ids,slot,cases,prepare,eligible,trip,score,rows,stats,high,cmp,med,count,shot,seedFor,together}=C;
const both=[8641,41408];
function filter(i){
  const r=new B.Run(seedFor(i));
  const a=r.draw(ids(1,12),3);r.draw([1,2]);r.draw([1,2]);
  const b=r.draw(ids(1,12),3);
  return [a,b];
}
function paired(){
  const arr=[];
  for(const i of ids(...both)){
    const [a,b]=filter(i);
    if(!together(a)||!together(b))continue;
    const old=prepare(i,{keep:8}),alt=prepare(i,{keep:11});
    for(const r of [old,alt]){
      assert.deepEqual(r.first,a);assert.deepEqual(r.offer,b);
      assert.equal(r.hero.items[3].x,0);
    }
    const prefix=r=>[r.random,r.pre,r.gold,r.path,{...r.hero,items:r.hero.items.slice(0,3)}];
    assert.deepEqual(prefix(old),prefix(alt));arr.push(i);
  }
  return arr;
}
function sell(r,id){
  const p=r.item(id);assert(p);
  if(p.x){assert(r.arrange());assert(r.move({...p,x:0,y:0}));assert(r.confirm())}
  assert(r.recycle(id));
}
const mix={shop:true,pay:6,trade:r=>sell(r,3),boss:'HRX'};
function runPair(a){
  const fixed=(keep,n)=>rows(a,n,{keep,...mix});
  const aa=fixed(11,11),ff=fixed(8,8),fa=fixed(8,11),af=fixed(11,8);
  const partial=v=>[v.i,v.win,v.left,v.block,v.heal,v.taps,v.gold,v.start];
  assert.deepEqual(fa.map(partial),af.map(partial));
  log({len:a.length,first:a.slice(0,10),marks:count(a.map(i=>prepare(i).hero.extra)),fa:stats(fa),ff:stats(ff),aa:stats(aa),
    vsFF:cmp(fa,ff),vsAA:cmp(fa,aa),lose:fa.filter((x,j)=>x.left<=Math.max(ff[j].left,aa[j].left)).slice(0,4).map(x=>x.i),
    spread:count(fa.map(x=>[x.block,x.heal,x.taps]))});
}
function inventory(j){
  const a=cases(j);
  for(const keep of [8,11]){
    const sample=eligible(a,keep),newOne=rows(sample,19-keep,{keep,...mix}),same=rows(sample,keep,{keep,...mix});
    log({keep,len:sample.length,newOne:stats(newOne),same:stats(same),vs:cmp(newOne,same)});
  }
}
if(require.main===module){
  if(process.argv.includes('--old'))inventory(slot());
  else{
    for(const i of cases(0).concat(cases(1),cases(2)))assert.deepEqual(filter(i),[prepare(i).first,prepare(i).offer]);
    runPair(paired());
  }
}
module.exports={...C,paired,filter,sell,mix,both,inventory};
