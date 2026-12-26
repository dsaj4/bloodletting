'use strict';
// Pair individual histories before counting how many changes actually
// rescue a lost line. A cell can win on speed without rescuing any loss.
const J=require('./milestone.cjs');
const {assert,again,first,source,probe,sheets,simulate,score,dist,group,round,count,sum,times}=J;
function paired(rows){
  const groups=Object.values(Object.groupBy(rows.filter(r=>r.match),r=>r.i));
  const out=groups.map(b=>{
    const by=Object.groupBy(b,r=>r.k);
    const bank=by.bank,fang=by.fang;
    const lost=x=>score(x,'dual').lost;
    return {i:b[0].i,flip:bank[0].plan.rule!==fang[0].plan.rule,was:lost(bank),now:lost(fang),
      cover:lost(by.cover),pickedCover:score(by.cover,'rule').lost,back:score(bank,'wide').lost,
      danger:lost(bank)>0&&lost(fang)===0};
  });
  const changed=out.filter(v=>v.flip);
  const helped=changed.filter(v=>v.danger);
  const split=helped.filter(v=>v.cover>0);
  return {n:out.length,flips:changed.length,helped:helped.length,saved:helped.filter(r=>r.back===0).length,
    alsoCover:helped.filter(v=>!v.cover).length,examples:split.map(r=>r.i),
    alreadySafe:changed.filter(v=>!v.was).length,missed:out.filter(v=>!v.flip&&v.danger).length};
}
function tempo(i=1424,change='dual'){
  const s=source(i,'bank'),p=['elite','rush'];
  const go=(a,b)=>{
    const r=probe(s,p,{kit:'shield',policy:'wait',change,clocks:[times(a,0),times(b,1)]});
    const hit=r.battles[0].events.find(e=>e.side&&e.type==='fire'&&e.hit);
    return [a,b,r.initial.hp,round(hit.t),hit.damage,r.probes[0].left,r.probes[0].after.hp,
      round(r.report.left),r.probes.length,r.report.win];
  };
  return [961,i].flatMap(a=>[961,i].map(b=>go(a,b)));
}
function tempoSweep(){
  return [970,991,1424].map(i=>{
    const s=source(i,i===991?'cover':'bank');
    const out={i};
    for(const change of ['dual','wide']){
      const a=first.map(j=>probe(s,['elite','rush'],{kit:'shield',change,policy:'wait',clocks:[times(j,0),times(j,1)]}));
      out[change]={win:a.filter(r=>r.report.win).length,byHit:count(a.map(r=>String(r.battles[0].events
        .find(e=>e.side&&e.type==='fire'&&e.hit)?.damage)+'-'+Number(r.report.win)))};
    }
    return out;
  });
}
if(require.main===module){
  console.log(JSON.stringify({trace:tempo(),alternate:tempo(1424,'wide'),stress:tempoSweep()}));
  if(!process.argv.includes('--clock'))console.log(JSON.stringify(paired(simulate(sheets(process.argv.includes('--test')?again:first,.55,'matched')))));
}
module.exports={paired,tempo,tempoSweep};
