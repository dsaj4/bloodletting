'use strict';
// Secondary comparison of complete, legal heart vs bottle pairings.
// A 12-line aggregate diagnoses potential. It is never a player's forecast.
const J=require('./milestone.cjs');
const {assert,first,again,source,sheets,pairs,play,rank,count,round,dist,sum,group}=J;
const hearts=['dual','slow'],bottles=['wide','narrow'];
const all=hearts.flatMap(a=>bottles.map(b=>[a,b]));
function screenGroup(arr,rate){
  const slips=sheets(arr,rate,'duo');
  return slips.map(slip=>{
    const s=source(slip.i,slip.k),o={rate,kit:slip.plan.kit,policy:'wait'};
    const row={};
    for(const name of [...hearts,...bottles]){
      row[name]=pairs.map(p=>play(s,p,name,o));
    }
    row.fastSlow=pairs.map(p=>play(s,p,'slow',{rate,kit:'blade',policy:'ready'}));
    return {...slip,row};
  });
}
function winner(h,b,metric){
  const hw=h.filter(x=>x.ok).length,bw=b.filter(x=>x.ok).length;
  if(hw!==bw)return hw>bw?'H':'B';
  let lead=0;
  for(let j=0;j<h.length;j++)if(h[j].ok&&b[j].ok)
    lead+=metric==='time'?b[j].time-h[j].time:h[j].hp-b[j].hp;
  return Math.abs(lead)<1e-6?'=':lead>0?'H':'B';
}
function cells(rows,h,b){
  const get=(r,metric)=>winner(r.row[h],r.row[b],metric);
  const groups=Object.values(Object.groupBy(rows,r=>r.i));
  for(const g of groups)assert.deepEqual(g.map(s=>s.k),['bank','fang']);
  const flips=metric=>count(groups.map(([a,f])=>get(a,metric)+get(f,metric)));
  const byState=group(rows,r=>r.k,a=>{
    const v=a.flatMap(r=>r.row[h].map((x,j)=>[x,r.row[b][j]]));
    return {lost:[0,1].map(i=>v.filter(r=>!r[i].ok).length),
      time:count(v.map(([x,y])=>rank(y,x))),hp:count(v.map(([x,y])=>rank(y,x,'hp')))};
  });
  return {h,b,orders:flips('time'),health:flips('hp'),...byState};
}
function report(arr,rate){
  const rows=screenGroup(arr,rate);
  const log=v=>console.log(JSON.stringify(v));
  log({rate,n:rows.length/2});
  for(const p of all)log(cells(rows,...p));
  const lead=group(rows,r=>r.k,a=>{
    const pairs=a.flatMap(r=>r.row.fastSlow.map((x,j)=>[x,r.row[r.plan.rule==='W'?'wide':'dual'][j]]));
    return {slowLoss:pairs.filter(([x])=>!x.ok).length,vsRule:count(pairs.map(([x,y])=>rank(y,x))),
      byHP:count(pairs.map(([x,y])=>rank(y,x,'hp'))),
      both:pairs.filter(([x,y])=>x.ok&&y.ok&&x.time<y.time-1e-7&&x.hp>y.hp+1e-7).length};
  });
  log({fastSlow:lead});
}
if(require.main===module){
  for(const rate of [.55,.75])report(process.argv.includes('--test')?again:first,rate);
}
module.exports={screenGroup,winner,cells,report};
