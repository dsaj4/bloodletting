'use strict';
const J=require('./habit-check.cjs');
const {B,kits,ids,all,base,assert,tick,score,go,count,by,round,freq,stats,compare,seedFor}=J;
function reaction(steps){
  return function*(f){
    assert.equal(f.me.groups.length,1);
    const g=f.me.groups[0];
    let n=0;
    while(!f.done){
      while(!f.done&&!B.full(g)){
        assert(f.t<80);
        f.advance((tick(f.t)+1)/B.HZ);
      }
      if(f.done)return;
      const delay=typeof steps==='number'?steps:steps[n++];
      assert(Number.isInteger(delay)&&delay>=0);
      yield (tick(f.t)+delay)/B.HZ;
    }
  };
}
const arms={
  blade:{kit:'blade'},shield:{kit:'shield'},
  right:{kit:'shield',poses:{right:'blade'}},
  rush:{kit:'blade',poses:{rush:'shield'}},
  first:{kit:'shield',poses:{'1B':'blade'}},
  once:{kit:'shield',poses:{'1A':'blade','1B':'blade'}},
};
function sweep(lag){
  const lines={};
  for(const [label,opts] of Object.entries(arms)){
    const rs=all.map((_,path)=>score(go({path,...opts},reaction(lag))));
    lines[label]=[freq(rs,'stop'),rs.flatMap((v,i)=>v.win?[]:[i])];
  }
  return [lag,lines];
}
function example(path,lag,opts){
  const r=go({path,...opts},reaction(lag));
  return r.battles.map(b=>[b.node,b.kit,round(b.start),round(b.left),round(b.t),b.inputs.map(e=>round(e.t)),round(b.me.absorbed)]);
}
if(require.main===module)for(const d of [0,48,59,60,61,66,72,84,120])console.log(JSON.stringify(sweep(d)));
module.exports={...J,reaction,arms,sweep,example};
