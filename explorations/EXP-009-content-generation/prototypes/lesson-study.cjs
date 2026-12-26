'use strict';
const {B,assert,round,plans,end,journey,events,check,eligibility,plan,run}=require('./lesson.cjs');
// 64 additional schedules: intermediate start phases and a new jitter sequence.
function fresh(){
  return [12,18,24,30,36,48,60,72].flatMap(gap=>[1,3,5,7].flatMap(phase=>[false,true].map(vary=>{
    let seed=52000+gap*8+phase;
    const ts=[];
    for(let k=gap-Math.floor(gap*phase/8);k<80*B.HZ;){
      ts.push(k/B.HZ);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      k+=vary?Math.round(gap*(.7+.6*seed/2**32)):gap;
    }
    return ts;
  })));
}
const count=arr=>arr.filter(Boolean).length;
const diff=(a,b)=>[count(b.map((n,i)=>n&&!a[i])),count(a.map((n,i)=>n&&!b[i]))];
function subset(list,h){
  const base=list.map(ts=>journey(h,0,'same',30,'blade',ts));
  const a=base.map(r=>r.report.win);
  const flags=base.map((r,i)=>{
    const b=r.battles[2];
    check(b);
    const e=events(b);
    assert.equal(e.first,Math.round(list[i].find(t=>t>=5)*120));
    if(e.ready!==undefined)assert.equal(e.ready-e.first,360);
    const {ready,trigger}=eligibility(b);
    assert.equal(b.win,r.report.win);
    return [+ready,+trigger,ready?e.stop-e.ready:0];
  });
  const at=(when,d)=>list.map((ts,i)=>{
    const r=journey(h,0,when,d,'blade',ts);
    assert.equal(r.report.win,r.battles[2].win);
    // A scheduled extra check can occur after death. It then never fires.
    assert.equal(events(r.battles[2]).first,Math.round(plan(ts,when,d).find(t=>t>=5)*120));
    return r.report.win;
  });
  const facts={
    win:count(a),
    lostBoth:count(flags.map(([r,t],i)=>!a[i]&&r&&t)),
    lostA:count(flags.map(([r],i)=>!a[i]&&r)),
    lostB:count(flags.map(([,t],i)=>!a[i]&&t)),
    wonB:count(flags.map(([,t],i)=>a[i]&&t))
  };
  const values={},picks=[];
  for(const d of [0,30,40]){
    const first=at('first',d),second=at('second',d);
    const policy=flags.map(([r],i)=>a[i]||(r?second[i]:first[i]));
    const timed=flags.map(([,,window],i)=>a[i]||(window>d?second[i]:first[i]));
    const best=a.map((v,i)=>v||second[i]||first[i]);
    const aValid=flags.map(([r],i)=>!a[i]&&r&&second[i]);
    values[d]={first:diff(a,first),second:diff(a,second),AandSaved:count(aValid),
      retrySaved:count(policy)-facts.win,timedSaved:count(timed)-facts.win,possible:count(best)-facts.win,
      byEquipment:diff(a,h===1?first:second)[0]};
    if(d===30)picks.push(...a.map((v,i)=>({v,first:first[i],second:second[i],A:flags[i][0],width:flags[i][2]})));
  }
  return {h,facts,values,picks};
}
function switchClock(old,other){
  // The first and second attempt do not share a clock here.
  // For each original defeat, try all fresh schedules with the same investment.
  const out={};
  for(const mode of ['same','first','second','byReport','byTime']){
    let cases=0,save=0,harm=0,won=0;
    for(const prev of old.picks.filter(p=>!p.v))for(const next of other.picks){
      const k=mode==='byReport'?(prev.A?'second':'first'):mode==='byTime'?(prev.width>30?'second':'first'):mode;
      const result=k==='same'?next.v:next[k];
      cases++;save+=+(!next.v&&result);harm+=+(next.v&&!result);won+=+result;
    }
    out[mode]=[cases,won,save,harm];
  }
  return out;
}
function invest(list){
  const data={};
  for(const boss of ['blade','fang']){
    const rows=[6,5,4].map(h=>list.map(ts=>run({hammer:h,blade:6-h,boss},ts,ts)));
    const all=rows.map(rs=>rs.map(r=>r.report.win));
    const stats=rows.map((rs,j)=>[count(rs.map(r=>r.battles[2].win)),count(all[j]),count(rs.map(r=>end(r)==='zero'))]);
    const lostGate=rows[0].map((r,i)=>!r.battles[2].win&&eligibility(r.battles[2]).trigger);
    const rescued=rows.map(rs=>count(rs.map((r,i)=>lostGate[i]&&r.report.win)));
    data[boss]={stats,rescued,change:all.slice(1).map(x=>diff(all[0],x))};
  }
  return data;
}
// Additional question after observing the narrow windows. Can a change at the shop
// preserve the 30-coin budget, use no extra inspections and save the other cases?
function budget(list){
  const moves=[1,2,3,4,5].map(h=>list.map(ts=>journey(h,0,'same',30,'blade',ts)));
  const first=moves[0];
  const loss=first.flatMap((r,i)=>r.report.win?[]:[i]);
  const missed=loss.filter(i=>!['first','second'].some(k=>journey(1,0,k,30,'blade',list[i]).report.win));
  const rows=moves.map((runs,j)=>{
    for(const r of runs){
      assert.equal(r.log.wallet,30);assert.equal(r.log.walletAfter,0);
      if(r.battles[3])assert.equal(r.battles[3].events.find(e=>!e.side&&e.type==='fire').hit,25);
    }
    return [j+1,count(runs.map(r=>end(r)==='zero')),count(missed.map(i=>runs[i].report.win)),
      runs.flatMap((r,i)=>r.report.win?[]:[i+1])];
  });
  return {missed:missed.length,rows};
}
function main(){
  const add=fresh();
  assert.equal(new Set([...plans,...add].map(x=>x.join(','))).size,128);
  if(process.argv.includes('--budget'))return console.log(JSON.stringify([budget(plans),budget(add)]));
  for(const h of [6,5,1]){
    const old=subset(plans,h),other=subset(add,h);
    const clock=switchClock(old,other);
    delete old.picks;delete other.picks;
    console.log(JSON.stringify({old,other,clock}));
  }
  console.log(JSON.stringify({original:invest(plans),additional:invest(add)}));
}
if(require.main===module)main();
module.exports={fresh,subset,switchClock,invest};
