'use strict';
// Prospective replication after the 6 s example. No condition on the
// first loot. Cover only at 8A, then double outlets and starting shield.
// Hold first shot until t >= 6 only against an elite; normal waits unchanged.
const J=require('./milestone.cjs');
const {assert,source,probe,pairs,screen,ids,round,sum,count,group,times,dist}=J;
function check(arr){
  const slips=arr.map(i=>({i,s:source(i,'cover'),v:screen(source(i,'cover'))}));
  const rows=slips.flatMap(({i,s,v})=>pairs.map(p=>{
    const opts={change:'dual',kit:'shield',policy:'wait'};
    const x=probe(s,p,opts),w=probe(s,p,{...opts,change:'wide'});
    const clocks=p.map((k,j)=>times(i,j).filter(t=>k!=='elite'||t>=6));
    const y=p.includes('elite')?probe(s,p,{...opts,clocks}):x;
    if(p.includes('elite')){
      const control=probe(s,p,{...opts,clocks,change:'wide'});
      assert.deepEqual(control.battles,w.battles);
    }
    const cashTest=r=>{
      if(!r.report.win)return null;
      const left=r.hero.hp;
      J.visit(r,'shop');
      const item=r.shelf[4];
      const ok=r.buy(4);
      if(ok)assert(Math.abs(left-7-r.hero.hp)<1e-6);
      return {item,ok,left};
    };
    const ay=cashTest(y),aw=cashTest(w);
    if(ay&&aw)assert.equal(ay.item,aw.item);
    const word=entries=>entries.map(r=>r.report.win?'W':'L').join('');
    const secs=r=>sum(r.battles.map(b=>b.t));
    return {i,cup:s.first.includes(8),v,path:p.join('+'),trio:word([x,y,w]),shift:word([x,y]),
      after:y.report.win,bottle:w.report.win,heart:ay?.left,wide:aw?.left,spend:ay&&aw?Number(ay.ok)+'/'+Number(aw.ok):'skip',both:y.report.win&&w.report.win,
      lower:ay&&aw&&ay.left+1e-7<aw.left,dt:secs(w)-secs(y),cost:secs(y)-secs(x)};
  }));
  const both=rows.filter(r=>r.both),errs=rows.filter(r=>!r.after);
  return {n:arr.length,records:rows.length,trio:count(rows.map(r=>r.trio)),byLoot:group(rows,r=>r.cup,a=>count(a.map(r=>r.shift))),
    danger:errs.length,where:count(errs.map(r=>r.path)),who:[...new Set(errs.map(r=>r.i))],
    affected:new Set(rows.filter(r=>r.shift==='LW').map(r=>r.i)).size,
    spend:count(both.map(r=>r.spend)),blood:dist(both,'heart'),wide:dist(both,'wide'),gap:dist(both.map(r=>({gap:r.wide-r.heart})),'gap'),
    dt:dist(both,'dt'),faster:both.filter(r=>r.dt>1e-7).length,lower:both.filter(r=>r.lower).length,
    cost:dist(both.filter(r=>r.shift==='WW'),'cost')};
}
if(require.main===module)console.log(JSON.stringify(check(ids(1473,1600))));
module.exports={check};
