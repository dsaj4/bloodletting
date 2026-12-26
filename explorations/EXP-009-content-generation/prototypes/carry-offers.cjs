'use strict';
// Follow-up on the same 63 offers, no new holdout. Check the other two
// items in the exact offer, with a single bottom-row layout per item.
const {extra,evaluate}=require('./carry-pick.cjs');
const {assert,B,settings,source,list,probe,result,count,explore,test}=require('./carry.cjs');
function offers(arr){
  const rows=[],screen=[];
  for(const s of list(arr,'fang')){
    const peers=s.first.filter(n=>n!==8);
    const cash=peers.map(n=>B.cards[n].price/2);
    const group=[];
    for(const n of s.first){
      const key='take'+n;
      settings[key]={kit:'blade',rewards:{'1A':n}};
      const alt=source(s.i,key);
      assert.deepEqual(alt.last.events,s.last.events);
      assert.equal(alt.gold,29);
      const pick=alt.hero.items.find(p=>p.uid===alt.uid);
      assert.equal(pick.n,n);
      const get=change=>{
        const r=probe(alt,['elite','rush'],{change,kit:{2:[2,1],[pick.uid]:[4,1]},policy:'wait'});
        return {n,...result(r),hp:r.hero.hp};
      };
      group.push({n,dual:get('dual'),wide:get('wide')});
    }
    const fang=group.find(r=>r.n===8);
    assert(fang.dual.win&&fang.wide.win);
    const rest=group.filter(r=>r.n!==8);
    const faster=rest.filter(r=>r.dual.win&&r.dual.time<fang.dual.time);
    const higher=rest.filter(r=>r.dual.win&&r.dual.hp>fang.dual.hp+1e-7);
    const dominate=faster.filter(r=>r.dual.hp>=fang.dual.hp-1e-7);
    const score=k=>evaluate(source(s.i,k),['elite','rush'],.55,'fixed');
    const change=score('bank').sign==='W'&&score('fang').sign==='D';
    screen.push({i:s.i,change,cover:score('cover').dual,other:Math.max(...cash),some:rest.some(r=>r.dual.win),fast:faster.map(r=>r.n),
      high:higher.map(r=>r.n),strict:dominate.map(r=>r.n)});
    rows.push(...group);
  }
  const freq=key=>count(screen.flatMap(r=>r[key]));
  const sets=key=>screen.filter(r=>r[key].length).length;
  const flips=screen.filter(r=>r.change);
  return {n:screen.length,flips:flips.length,others:flips.filter(r=>r.some).length,
    fasterInFlips:flips.filter(r=>r.fast.length).length,except:flips.filter(r=>!r.cover),
    cash:count(screen.map(r=>r.other)),any:screen.filter(r=>r.some).length,
    faster:sets('fast'),better:sets('high'),strict:sets('strict'),who:freq('fast'),whoBoth:freq('strict'),
    seen:count(rows.map(r=>r.n)),won:count(rows.filter(r=>r.dual.win).map(r=>r.n)),
    wide:count(rows.filter(r=>r.wide.win).map(r=>r.n))};
}
if(require.main===module)for(const g of [explore.concat(test),extra])console.log(JSON.stringify(offers(g)));
module.exports={offers};
