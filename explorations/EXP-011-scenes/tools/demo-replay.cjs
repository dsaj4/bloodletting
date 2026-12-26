'use strict';
// A replay checks each frame of combat. Validate the route separately, since
// the exported ledger records visits, not every purchase or drag operation.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const proto=path.resolve(root,'../../prototypes/first-playable');
const B=require(path.join(proto,'src/cards.js'));
require(path.join(proto,'src/run.js'));
const routes=['steady','bell','elite','west','east','loss'];
const files=routes.map(id=>'demo/proofs/'+id+'.json');
const seen=new Set();
let count=0;
for(const [i,f] of files.entries()){
  const log=JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
  assert.equal(log.relicRange,'first');
  const check=new B.Run(log.seed);
  assert.deepEqual(log.visits.map(v=>v.id),log.path);
  let choices=check.open;
  const battles=[];
  for(const id of log.path){
    assert.ok(choices.includes(id),f+' illegal edge to '+id);
    const {type,next}=B.nodes[id];
    if(B.enemyInfo[type])battles.push(id);
    choices=next;seen.add(id)
  }
  assert.deepEqual(battles,log.battles.map(r=>r.node));
  assert.equal(log.path[log.path.length-1],battles.at(-1));
  const win=routes[i]!=='loss';
  if(win)assert.equal(log.path.at(-1),'8A');
  assert.equal(log.battles.at(-1).win,win);
  for(const [j,r] of log.battles.entries()){
    if(j<log.battles.length-1)assert.ok(r.win);
    const type=B.nodes[r.node].type;
    assert.equal(r.cash,r.win?(type==='elite'?B.config.elite:type==='boss'?0:B.config.coin):0);
    assert.equal(r.restore,r.win?Math.min(r.spec.max-r.left,r.spec.max*B.config.recharge):0);
    assert.equal(r.start,r.spec.hp);
    assert.ok(r.spec.items.filter(p=>!p.x).length<=B.config.stock);
    for(const p of r.spec.items)assert.ok(!p.x||B.fits(p,r.spec.items,B.bottles[r.spec.bottle]));
    count++
  }
}
assert.deepEqual([...seen].sort(),Object.keys(B.nodes).sort());
execFileSync(process.execPath,[path.join(proto,'qa/replay.cjs'),...files],{cwd:root,stdio:'inherit'});
console.log(routes.length+' journeys, '+seen.size+' nodes, '+count+' battles matched');
