'use strict';
// Bounded shop search for the optional goal. Fixed seed 4, 200 ms, first fight shield attached.
// Slots use the buyer's real account. Every admitted combination is replayed by Run below.
// We coalesce refresh orders with equal payment: every blood purchase here is melted for 6.
const I=require('./retire.cjs');
const {trial,setup,lanes,assert,end,round}=I;
function* receipts(take){
  assert([0,13].includes(take));
  for(const sell of [false,true])for(const off of ['','1','3','13'])for(const pierce of [false,true]){
    for(let blood=0;blood<=7;blood++)for(let red=0;red<=Math.max(0,blood-1);red++){
      const cost=blood*7+red*4;
      if(50-cost<1)continue;
      const funds=33+(take?1:0)+(sell?6:0)+4*off.length+6*blood-4*Math.max(0,blood-1-red)-(pierce?12:0);
      // Bare centre hammer gets two hits before the cannon. Camp grants at most one hit upgrade.
      // Include stops short of the most affordable attack: more damage may wake a rush attacker earlier.
      for(let cap=9;cap<=1+Math.floor(funds/6);cap++){
        yield {take,sell,off,pierce,blood,red,cap,funds,cost,open:'join',forge:true};
      }
    }
  }
}
function mounts(p){
  return ['base',...p.sell?[]:['first'],...p.off.includes('1')?[]:['blade'],...p.off.includes('3')?[]:['join']];
}
function scan(take){
  const tests=[],available={},wins=[];
  for(const p of receipts(take)){
    const pass=[];
    for(const lane of lanes){
      const options=[];
      for(const mount of mounts(p))for(const wait of lane==='rush'?[false]:[false,true]){
        const r=trial(setup(lane,{...p,mount,wait}));
        const log=r.log['5A'];
        assert.equal(log.left,p.funds-(p.cap-1)*6);
        assert.equal(log.after,50-p.cost);
        const ok=end(r)==='zero';
        if(ok)options.push(mount+(wait?'-wait':''));
        tests.push(ok);
      }
      pass.push(options);
    }
    const key=pass.map(row=>+!!row.length).join('');
    available[key]=(available[key]||0)+1;
    if(key!=='000')wins.push({p,pass});
  }
  const winner=lane=>wins.filter(o=>o.pass[lane].length);
  const summary=lanes.map((lane,i)=>{
    const W=winner(i);
    const bestMin=rows=>rows.length?Math.min(...rows.map(w=>w.p.cost)):null;
    return [lane,W.length,bestMin(W.filter(w=>w.p.sell)),bestMin(W.filter(w=>!w.p.sell)),
      W.filter(w=>w.p.pierce).length];
  });
  return {take,trials:tests.length,receipts:[...receipts(take)].length,available,summary,
    adaptive:wins.filter(w=>w.pass.every(row=>row.length)).length,
    fixed:wins.filter(w=>w.pass[0].some(a=>w.pass.every(row=>row.includes(a)))).length,wins};
}
if(require.main===module){
  const data=[0,13].map(scan);
  if(!process.argv.includes('--full'))for(const d of data)delete d.wins;
  console.log(JSON.stringify(data));
}
module.exports={receipts,scan};
