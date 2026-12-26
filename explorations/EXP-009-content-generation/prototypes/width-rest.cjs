'use strict';
// Actual nodes, real costs. Resting to improve one hammer displaces
// either the heal or the heart upgrade used in the initial comparison.
const C=require('./width-clock.cjs');
const {eligible,first,test,plans,rows,vs,report,dist,assert}=C;
const both=['3C','7A'];
const saved={...plans.one,rests:both,paid:1};
function run(batch){
  const a=eligible(batch),wide=rows(a,plans.wide);
  for(const rests of [[],['3C'],['7A'],both]){
    const stages=[
      ['wide',plans.wide,0],['old',plans.old,0],['blade',plans.one,0],
      ['three',plans.one,3-rests.length],['four',plans.one,4-rests.length],
      ['five',plans.one,5-rests.length]
    ];
    for(const [name,option,paid] of stages){
      if(paid>4)continue;
      const b=rows(a,{...option,rests,paid});
      const wins=b.filter(x=>x.win);
      console.log(JSON.stringify({rests,name,paid,stats:report(b),left:dist(wins,'left'),
        vs:vs(b,wide)}));
    }
  }
}
if(require.main===module)run(process.argv.includes('--test')?test:first);
module.exports={run,saved};
