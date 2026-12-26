'use strict';
const {explore,test,foes,pairs,source,list,series,by,count,compare,assert}=require('./carry.cjs');
const wave=(samples,opts)=>pairs.map(p=>series(samples,p,opts));
const join=a=>a.flat();
const nWin=a=>a.filter(s=>s.win).length;
function roll(a,b){
  const first=a.flatMap((row,i)=>i%3?[]:row);
  const row={w:nWin(join(a)),first:first.filter(s=>s.stop!=='1').length,until:count(join(a).map(s=>s.stop)),
    scores:a.map(nWin)};
  if(b){
    const joinB=join(b),both=join(a).map((v,j)=>v.win||joinB[j].win);
    return {...row,shield:nWin(joinB),either:both.filter(Boolean).length,changes:compare(join(a),joinB)};
  }
  return row;
}
function grid(arr,scope='full'){
  for(const change of ['same','dual','wide']){
    for(const rate of [.55,.75,1]){
      if(scope==='spot'&&rate!==1)continue;
      const out={change,rate};
      for(const k of ['bank','early','detour']){
        const samples=list(arr,k);
        const a=wave(samples,{rate,change});
        const b=(rate===1||scope==='full')&&wave(samples,{rate,change,kit:'shield'});
        out[k]=roll(a,b);
      }
      console.log(JSON.stringify(out));
    }
  }
}
if(require.main===module)grid(process.argv.includes('--test')?test:explore,process.argv.includes('--spot')?'spot':'full');
module.exports={wave,join,nWin,roll,grid};
