'use strict';
// Follow-up to the primary comparison. No spending is the first control.
const C=require('./amber-audit.cjs');
const {assert,log,rows,stats,cmp,count,trip,score,paired,mix,round,analyze,third,high,combine}=C;
function budget(a,keep,n,shop,pay=0){
  const boss=n?(r=>combine(r,[2,r.R,4])):keep===8?'HGX':'BHX';
  const sellShield=n&&pay===6?mix.trade:undefined;
  const opt={keep,shop,boss,pay,trade:sellShield};
  const data=a.map(i=>{
    const r=trip(i,n,opt),v=score(r);
    assert.equal(v.gold,(shop?32-6*pay+(sellShield?4:0):59)+(n?0:5));
    return {...v,max:r.hero.max,full:r.hero.max-r.hero.hp<1e-6,t8:r.report.inputs.length};
  });
  return data;
}
function inspect(a,keep,n){
  const results=[];
  for(const pay of [0,1,2,3,4,5,6,null]){
    const v=budget(a,keep,n,pay!==null,pay||0);
    const key=pay===null?'dam':pay;
    results.push({key,win:v.filter(x=>x.win).length,full:v.filter(x=>x.full).length,clicks:count(v.map(x=>x.t8)),
      median:stats(v),low:Math.min(...v.map(x=>x.left)),max:count(v.map(x=>x.max))});
  }
  log({keep,n,results});
}
// Keep the main audit intact. Separately challenge every arm with the same
// refinement ladder, including the third offer, a pass and an intact shield.
function revisit(a){
  const match=[8,11].map(keep=>{
    const initial=analyze(a,keep);
    const p=[initial.map(x=>x.p)],c=[initial.map(x=>x.c)];
    for(const n of [19-keep,keep,0,third]){
      const bag=n===19-keep?p:c;
      for(let pay=0;pay<=6;pay++){
        bag.push(budget(a,keep,n,true,pay));
        if(pay<=5)bag.push(rows(a,n,{keep,shop:true,pay,boss:n?(r=>combine(r,[2,3,r.R,4])):'HGX'}));
      }
      bag.push(budget(a,keep,n,false));
    }
    const pair=p.reduce(high),other=c.reduce(high);
    log({keep,more:cmp(pair,other),candidates:[p.length,c.length]});
    return a.map((i,j)=>({i,was:initial[j].d>0,now:pair[j].left>other[j].left}));
  });
  const both=k=>a.filter((i,j)=>match.every(group=>group[j][k]));
  const was=both('was'),now=both('now');
  log({was,now,lost:was.filter(i=>!now.includes(i)),added:now.filter(i=>!was.includes(i))});
}
if(require.main===module&&process.argv.includes('--cross'))revisit(paired());
else if(require.main===module){
  const a=paired();
  const free=budget(a,8,11,true),one=budget(a,8,11,true,1);
  const diff=count(one.map((x,j)=>round(x.left-free[j].left)));
  assert.equal(diff['-1'],a.length);log({diff});
  for(const keep of [8,11])for(const n of [19-keep,keep,0])inspect(a,keep,n);
}
module.exports={...C,budget,inspect,revisit};
