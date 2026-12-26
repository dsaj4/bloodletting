'use strict';
const {B,assert,foes,source,start,probe,shop,count,explore,test}=require('./carry.cjs');
function link(a,b){
  // Only call two heroes identical when the battle snapshot, inventory,
  // available funds, next id and random stream all match.
  const same=x=>[x.uid,x.random,x.gold,x.hero];
  return require('node:util').isDeepStrictEqual(same(a),same(b));
}
function group(arr,change,rate){
  const n=arr.length,op={change,rate},after={},pre=Object.fromEntries(foes.map(k=>[k,0]));
  let instant=0,erase=0,extra=0;
  for(const i of arr){
    const a=source(i,'bank'),b=source(i,'early'),c=source(i,'detour');
    const [x,y,z]=[a,b,c].map(s=>start(s,op));
    if(require('node:util').isDeepStrictEqual(x.hero,z.hero))erase++;
    assert.equal(z.gold-x.gold,10);
    assert.equal(a.hero.max+6,c.hero.max);
    shop(x,'match');shop(y,'match');
    assert.deepEqual(x.bills[0].stock,y.bills[0].stock);
    assert.equal(x.gold,y.gold);
    assert.equal(x.item(2).hit,y.item(2).hit);
    if(link(x,y))instant++;
    if(y.hero.hp>x.hero.hp)extra++;
    for(const k of foes){
      const left=probe(a,[k],{...op,at:1}),right=probe(b,[k],{...op,at:1});
      let tag;
      if(!left.report.win||!right.report.win)tag=(left.report.win?'W':'L')+(right.report.win?'W':'L');
      else{
        assert.deepEqual(left.bills[0].stock,right.bills[0].stock);
        const d=left.hero.hp-right.hero.hp;
        tag=link(left,right)?'equal':Math.abs(d)<1e-7?'round':d>0?'bankHP':'earlyHP';
      }
      (after[k]??=[]).push(tag);
      if(left.report.win&&left.report.left===right.report.left&&left.report.t===right.report.t)pre[k]++;
    }
  }
  if(rate===1)assert.equal(instant,n);
  if(change==='dual'&&rate===1)assert.equal(erase,n);
  return {n,change,rate,instant,extra,erase,pre,after:Object.fromEntries(foes.map(k=>[k,count(after[k])]))};
}
if(require.main===module){
  const arr=process.argv.includes('--test')?test:explore;
  for(const change of ['same','dual','wide'])for(const rate of [.55,.75,1])console.log(JSON.stringify(group(arr,change,rate)));
}
module.exports={link,group};
