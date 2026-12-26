'use strict';
const C=require('./width-clock.cjs');
const {assert,play,plans,clocks}=C;
const S=require('./first-hit-core.js');
const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'first-hit-data.js');
function examples(){
  const data={};
  for(const [i,row] of [[1655,14],[2065,15]]){
    const ts=clocks(i)['8A'].filter(t=>t<35).map(S.hz);
    const r=play(i,plans.wide);
    assert.deepEqual(S.setup(row),r.report.spec);
    const exact=S.pilot(S.open(row),ts,60*row),early=S.pilot(S.open(row),ts,60*row-2);
    assert.equal(exact.end,S.snap(r.report.t));assert(exact.good&&!early.good);
    assert.equal(early.first,60*row-1);
    data[row]={i,ts};
  }
  return data;
}
function pack(){
  const ticks=clocks(1752)['8A'].filter(t=>t<35).map(S.hz);
  for(const [i,k,row,joined] of [[1605,'wide',14,false],[1615,'wide',15,false],
    [1752,'wide',15,false],[1752,'roll',15,true]]){
    const r=play(i,plans[k]);
    assert.equal(r.report.node,'8A');
    assert.deepEqual(S.setup(row,joined),r.report.spec);
    if(i===1752){
      // Both have the same first permitted actual slot after 7.5s.
      const a=S.pilot(S.open(row,joined),ticks,900);
      assert.equal(a.end,S.snap(r.report.t));
      assert.equal(a.good,joined);
    }
  }
  return ticks.filter(t=>t>=900);
}
if(require.main===module){
  const ticks=pack(),src='// Shared opportunities from 1752. No battle answers.\nconst HIT_CLOCK='+JSON.stringify(ticks)+';\nconst HIT_EXAMPLES='+JSON.stringify(examples())+';\n';
  if(process.argv.includes('--write'))fs.writeFileSync(file,src);
  assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),src);
  console.log(ticks.slice(0,7),'first seconds',ticks[0]/120);
}
module.exports={pack,examples};
