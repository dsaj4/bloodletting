'use strict';
// T-037. Each opening is a fresh, unmodified Run. The only cross-run state is a price notebook.
const assert=require('node:assert/strict');
const B=require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');
const {fight,setup}=require('./matrix.cjs');
const {pick}=require('./choices.cjs');
const seeds=Array.from({length:64},(_,i)=>(24+Math.imul(i,2654435761))>>>0);
const complete=new Map(B.cards.slice(1,13).map(c=>[c.name,c.price/2]));
function visit(seed,book,aim,study=false,discover=false) {
  const r=new B.Run(seed);
  assert(r.enter('1A'));
  fight(r,setup('direct'));
  assert.equal(r.stage,'loot');
  const view=Object.freeze({names:Object.freeze(r.loot.map(i=>B.cards[i].name)),cash:r.gold,pass:B.config.pass});
  const original=new Map(book);
  const choice=pick(view,original,aim,study&&discover);
  assert.deepEqual(original,book);
  const reward=choice<0 ? 0 : r.loot[choice];
  const base=r.gold+B.config.pass;
  assert(r.reward(reward));
  if(reward){
    assert(r.arrange());
    const item=r.stash[0],gold=r.gold;
    assert.equal(item.n,reward);
    // Quote is revealed only after receipt. Verify against the actual transaction.
    const quote=B.cards[item.n].price/2;
    assert(r.recycle(item.uid)&&r.confirm());
    assert.equal(r.gold-gold,quote);
    if(study)book.set(view.names[choice],quote);
  }
  assert(r.enter('2A'));
  const before=r.gold;
  assert.equal(r.options(r.item(2)).pierce,12);
  assert(r.refine(2,'pierce'));
  assert.equal(r.options(r.item(2)).hit,6);
  const possible=r.can(6);
  if(aim!=='one')assert.equal(r.refine(2,'hit'),possible);
  return {seed,cards:r.loot.join(','),reward,base,before,possible,known:book.size};
}
function sample(list,book,aim,study=false,discover=false) {
  const previous=new Map(book);
  const log=list.map(s=>visit(s,book,aim,study,discover));
  if(!study)assert.deepEqual(book,previous);
  const count=fn=>log.filter(fn).length;
  return {log, stats:{known:book.size,sold:count(v=>v.reward),losses:count(v=>v.before<v.base),
    diff:log.reduce((s,v)=>s+v.before-v.base,0),canBuyBoth:count(v=>v.possible)}};
}
function compare(reversed=false) {
  const first=seeds.slice(0,32),last=seeds.slice(32);
  if(reversed){first.reverse();last.reverse();}
  const a=new Map(),b=new Map();
  const cautious=sample(first,a,'two',true);
  const trying=sample(first,b,'two',true,true);
  const blank=sample(last,a,'two');
  const frozen=sample(last,b,'two');
  const one=sample(last,b,'one');
  const cash=sample(last,b,'cash');
  const oracle=sample(last,complete,'two');
  return {cautious,trying,blank,frozen,one,cash,oracle};
}

// Additional projection on the same menus. Expose only the first k visits' quotes.
function snapshots({trying,frozen}) {
  return [0,1,2,4,8,12,16,32].map(k=>{
    const book=new Map();
    for(const v of trying.log.slice(0,k))if(v.reward)book.set(B.cards[v.reward].name,v.before-12);
    const able=frozen.log.filter(v=>{
      const names=v.cards.split(',').map(i=>B.cards[i].name);
      const slot=pick({names,cash:12,pass:5},book,'two');
      return slot>=0 && book.get(names[slot])>=6;
    }).length;
    return {visits:k,known:book.size,able};
  });
}
function check() {
  const view={names:['x','y','z'],cash:12,pass:5};
  const book=new Map();
  assert.equal(pick(view,book,'two'),-1);
  assert.equal(pick(view,book,'two',true),0);
  book.set('x',6);book.set('y',7);
  assert.equal(pick(view,book,'two'),0);
  assert.equal(pick(view,book,'cash'),1);
  assert.equal(pick(view,book,'one'),-1);
  const quote=visit(24,new Map(),'two',true,true);
  assert.equal(quote.before,16);
  assert.equal(visit(24,complete,'two').before,19);
  assert.equal(visit(24,complete,'one').before,17);
  assert.equal(new Set(seeds).size,64);
}
if(require.main===module){
  check();
  for(const reversed of [false,true]){
    const result=compare(reversed),{trying,frozen,cash}=result;
    console.log('Reverse each block?',reversed);
    console.table(Object.entries(result).map(([method,x])=>({method,...x.stats})));
    console.table(snapshots(result));
    const choices=frozen.log.map((v,i)=>({...v,cash:cash.log[i].reward})).filter(v=>v.reward!==v.cash);
    console.log('Different quotes chosen for threshold vs cash:',choices.length);
    assert.equal(trying.stats.losses,4);
    assert.equal(frozen.stats.known,12);
    assert.equal(result.blank.stats.canBuyBoth,0);
    assert.equal(frozen.stats.canBuyBoth,30);
    assert.equal(result.one.stats.sold,0);
    assert.equal(cash.stats.sold,30);
    assert.equal(cash.stats.diff-frozen.stats.diff,8);
    assert.equal(choices.length,8);
    assert.deepEqual(frozen.log,result.oracle.log);
    console.table(choices.slice(0,2));
    console.log('Test menus w/o duplicates (unordered):',
      new Set(frozen.log.map(v=>v.cards.split(',').sort().join(','))).size);
  }
}
module.exports={compare,check,visit,seeds,snapshots};
