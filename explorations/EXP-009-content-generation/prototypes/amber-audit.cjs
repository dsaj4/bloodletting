'use strict';
const C=require('./amber-routes.cjs');
const {B,assert,round,log,med,sum,count,rows,stats,cmp,high,score,trip,cases,paired,eligible,mix,menu,combine,sell,prepare,shot}=C;
const third=r=>r.offer.find(n=>![8,11].includes(n));
const extraPlan=(style,shop=true)=>({
  shop,pay:shop?5:0,
  boss:r=>combine(r,style===0?[2,r.X,r.R]:style===1?[2,r.R]:[2,r.R,3])
});
const additional={
  two:{...menu.slow,pay:2},four:{...menu.slow,pay:4},
  thirdA:extraPlan(0),thirdB:extraPlan(1),thirdC:extraPlan(2),thirdD:extraPlan(0,false),
  next:{shop:true,trade:r=>sell(r,3),pay:6,boss:'HRX/B:g'},
  useShield:{shop:true,boss:'HRX/G',pay:6,trade:r=>sell(r,1)},
  oldOnly:{shop:true,boss:'HGX',pay:6,trade:r=>sell(r,r.R)},
  revert:{shop:true,boss:'HGX',pay:5},
  protect:{shop:true,boss:'HX/GR:r',pay:5}
};
const passKeys=['trade','reroll','hunt','money','extra','more','original','up'];
const mean=a=>round(sum(a.map(x=>x.left))/a.length);
function analyze(a,keep){
  const out={},list={...menu,...additional};
  for(const [k,n] of [['pair',19-keep],['dupe',keep],['skip',0],['other',third]]){
    const pool={};
    for(const [label,o] of Object.entries(list)){
      if(k==='skip'&&!passKeys.includes(label))continue;
      if(k==='other'&&!passKeys.includes(label)&&!label.startsWith('third'))continue;
      if(!['other','skip'].includes(k)&&label.startsWith('third'))continue;
      pool[label]=rows(a,n,{keep,...o});
    }
    const best=Object.values(pool).reduce(high);
    out[k]={pool,best};
  }
  const p=out.pair.best,base=out.pair.pool.six,alt=out.dupe.best;
  const rivals=[alt,out.skip.best,out.other.best].reduce(high);
  const cnt=t=>count(t.map((v,j)=>p[j].left>v.left?1:p[j].left===v.left?0:-1));
  const side=a.map((i,j)=>({i,d:Math.sign(p[j].left-rivals[j].left),p:p[j],c:rivals[j]}));
  log({keep,counts:Object.values(out).map(t=>Object.keys(t.pool).length),
    base:mean(base),vs:cmp(p,rivals),dup:cnt(alt),third:cnt(out.other.best),after:cmp(p,rivals,'end'),baseVs:cmp(base,rivals),
    extra:cmp(p,base),bestMean:[mean(p),mean(alt),mean(rivals)],bestWin:side.filter(x=>x.d>0).slice(0,5).map(x=>x.i),
    losses:side.filter(x=>x.d<0).slice(0,3),fail:count(out.pair.pool.dam.map(x=>x.battle))});
  const cheap=out.dupe.pool.slow;
  log({keep,duals:['two','slow','four','early'].map(k=>[k,mean(out.dupe.pool[k]),cmp(base,out.dupe.pool[k])])});
  const switchPlan=cheap.map((v,j)=>prepare(a[j],{keep}).pre.t>11.375?v:base[j]);
  log({keep,late:cmp(base,cheap),guess:cmp(switchPlan,base),both:cmp(switchPlan,high(base,cheap)),
    bench:[mean(base),mean(cheap),mean(switchPlan)],after:cmp(base,cheap,'end')});
  return side;
}
function check(){
  const a=paired(),f=analyze(a,8),g=analyze(a,11);
  const cross=f.filter((v,j)=>v.d===1&&g[j].d===1);
  log({common:cross.length,examples:cross.map(x=>x.i).slice(0,8)});
}
function repeat(){
  for(const keep of [8,11])for(const [mode,a,pre] of [['test',eligible(cases(1),keep),'all'],['last',eligible(cases(2),keep),'all'],
    ['worn',paired(),'worn']]){
    const pair=rows(a,19-keep,{keep,pre,...mix}),dupe=rows(a,keep,{keep,pre,...mix}),slow=rows(a,keep,{keep,pre,...menu.slow});
    log({keep,mode,n:a.length,vs:cmp(pair,dupe),vsSlow:cmp(pair,slow),pair:stats(pair),after:cmp(pair,dupe,'end')});
  }
}
if(require.main===module)process.argv.includes('--repeat')?repeat():check();
module.exports={...C,third,extraPlan,additional,analyze,repeat};
