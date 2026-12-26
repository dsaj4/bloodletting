'use strict';
const {B,assert,plans,fresh,all,journey,battle,hook,compare,n,count,end,round,tick}=require('./return.cjs');
const {seeds}=require('./return-supply.cjs');
const times=[...plans,...fresh()];
function branch(i,step='early',late='hammer',setup='field',ts=times[i]){
  const id=step==='early'?'6A':'5B';
  return journey(all[step==='early'?4:7],{seed:seeds[i],kit:'pair',early:'blade',late,rest:'heal',
    reward:'field',poses:setup==='field'?{}:{[id]:setup}},ts);
}
function review(i,t){
  const rows=[];
  for(const [step,late,setup] of [['early','blade','field'],['early','hammer','field'],
    ['late','blade','field'],['late','blade','blade'],['late','blade','three'],['early','blade','blade']]){
    const r=branch(i,step,late,setup,t);
    if(rows.length){
      assert.deepEqual(r.receipts.slice(0,4),rows[0].receipts.slice(0,4));
      assert.deepEqual(r.offers['3B'],rows[0].offers['3B']);
      assert.deepEqual(r.marks['4A'],rows[0].marks['4A']);
    }
    rows.push(r);
  }
  // No intervening stats from a shop when only the benched blade received upgrades.
  assert.deepEqual(battle(rows[0],'rush').events,battle(rows[2],'rush').events);
  return rows.map(end);
}
function study(offset){
  const rs=times.map((t,i)=>review(i,offset?times[(i+64)%128]:t));
  const v=k=>rs.map(r=>r[k]);
  const bad=rs.flatMap((r,i)=>r[0]==='6A'?[i+1]:[]);
  const allRescued=n(rs,r=>r[2]==='5B'&&(r[3]==='zero'||r[4]==='zero'));
  return {bad,paired:compare(v(0),v(1)),after:compare(v(2),v(3)),allRescued,first:compare(v(0),v(5)),
    field:count(v(0)),allEarly:count(v(1))};
}
function repeat(){
  const results=[];
  for(const p of [all[0],all[11],all[18]]){
    const pairs=plans.map(t=>{
      const base={kit:'pair',rest:'heal',seed:71001,swap:true};
      const a=journey(p,base,t),b=journey(p,{...base,late:'blade'},t);
      const [one,two]=a.battles.filter(b=>b.foe==='rush');
      const repeat=b.battles.find(b=>b.node==='6A');
      assert(one&&two&&repeat);
      return [hook(one).kind+'/'+hook(two).kind,end(a),end(b),round(two.left-repeat.left),round(two.t-repeat.t)];
    });
    results.push({path:p.join(''),hooks:count(pairs.map(v=>v[0])),out:count(pairs.map(v=>v[1]+'/'+v[2])),
      more:n(pairs,v=>v[3]>0),less:n(pairs,v=>v[3]<0),faster:n(pairs,v=>v[4]<0)});
  }
  return results;
}
if(require.main===module){
  console.log(JSON.stringify(repeat()));
  console.log(JSON.stringify(study(false)));
  console.log(JSON.stringify(study(true)));
}
module.exports={branch,review,repeat,study};
