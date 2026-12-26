'use strict';
const I=require('./return.cjs');
const {all,mid,hard,plans,fresh,n,assert,journey,battle,hook,summary,compare,count,round,end,type}=I;
const seeds=Array.from({length:128},(_,i)=>(Math.imul(i+1,0x9e3779b1)+53000)>>>0);
const row=(p,i,code='HH',swap=false,clock=null)=>{
  const seed=seeds[i],ts=clock||[...plans,...fresh()][i];
  return journey(p,{seed,kit:'pair',rest:'heal',reward:'field',swap,
    early:code[0]==='H'?'hit':'blade',late:code[1]==='H'?'hammer':'blade'},ts);
};
function batch(p,swap=false){
  const time=[...plans,...fresh()];
  const out={path:p.join(''),swap},orig=[],second=[],offers=[],cards=[],seven=[],exit=[];
  const after=new Set(),first=new Set(),change={},allRuns=[];
  for(const [i,t] of time.entries()){
    const v=['HH','HB','BH','BB'].map(c=>row(p,i,c,swap,t));
    const [hh,hb,bh,bb]=v;
    // All four histories must reach their 2A choice. No choices can change
    // the observed hand. Only compare later prices where both arrived.
    for(const r of v){
      assert.equal(r.bills[0].id,'2A');assert.equal(r.bills[0].amount,17);
      assert.equal(r.bills[0].left,5);
      first.add(r.bills[0].stock.join(','));
      if(r.offers[p[2]])assert.deepEqual(r.offers[p[2]],hh.offers[p[2]]);
      if(r.bills.length>1)after.add(r.bills[1].stock.join(','));
    }
    if(hh.offers[p[2]]){
      offers.push([...hh.offers[p[2]]].sort((a,b)=>a-b).join('/'));
      cards.push(hh.giftCard);
    }
    const b3=r=>r.battles.find(b=>b.node===p[2]);
    const diff=(x,y)=>round(x-y);
    if(b3(hh)&&b3(bh))orig.push(diff(b3(hh).left,b3(bh).left));
    if(hh.bills.length>1&&hb.bills.length>1){
      assert.equal(hh.bills[1].amount,hb.bills[1].amount);
      assert.equal(hh.bills[1].left,hb.bills[1].left);
      const a=hh.battles.find(b=>b.node===p[5]),b=hb.battles.find(b=>b.node===p[5]);
      const z=r=>battle(r,'boss');
      if(a&&b)second.push(diff(a.left,b.left));
      if(z(hh)&&z(hb)){
        const e=q=>q.events.filter(e=>!e.side&&e.type==='fire')[0]?.hit;
        // A full heart cannot rest. Our policy then takes the free +1.
        const full=q=>q.receipts.find(m=>m.id==='7A').hp>=z(q).spec.max-1e-7;
        const delta=e(z(hh))-e(z(hb));
        assert.equal(delta,Number(full(hh))-Number(full(hb)));
        seven.push(delta);exit.push(diff(z(hh).left,z(hb).left));
        if(delta&&!out.example)out.example={i:i+1,seed:hh.seed,at7:[hh,hb].map(q=>round(q.receipts.find(m=>m.id==='7A').hp)),hit:[e(z(hh)),e(z(hb))]};
        if(p[5]==='6C')assert.deepEqual(z(hh).events,z(hb).events);
      }
    }
    const result=v.map(end);
    allRuns.push(result);
    const info=change[hh.giftCard]??={pos:0,neg:0,equal:0,earlier:0,later:0,same:0};
    if(p[5]==='6A'&&hh.bills.length>1&&hb.bills.length>1){
      const a=hh.battles.find(b=>b.node==='6A'),b=hb.battles.find(b=>b.node==='6A');
      if(a&&b){
        const d=diff(a.left,b.left),u=diff(a.t,b.t);
        info[d>0?'pos':d<0?'neg':'equal']++;info[u<0?'earlier':u>0?'later':'same']++;
      }
    }
  }
  const compareHP=arr=>[n(arr,x=>x>0),n(arr,x=>x<0),n(arr,x=>x===0)];
  const by=i=>allRuns.map(x=>x[i]);
  return {...out,firstStock:first.size,secondStock:after.size,offers:new Set(offers).size,gifts:count(cards),
    first:compareHP(orig),second:compareHP(second),hitAfterRest:compareHP(seven),bossLeft:compareHP(exit),detail:change,
    scores:[0,1,2,3].map(i=>count(by(i))),atShop:compare(by(1),by(0)),afterEarlyBlade:compare(by(3),by(2))};
}
if(require.main===module){
  for(const k of [0,4,3,7])console.log(JSON.stringify(batch(all[k])));
  console.log(JSON.stringify(batch(mid,true)));
}
module.exports={seeds,batch,row};
