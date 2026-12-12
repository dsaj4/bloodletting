'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const B=require('../src/cards.js');require('../src/engine.js');require('../src/run.js');
if(process.argv.length<3)throw Error('node qa/replay.cjs <记录.json> ...');
for(const file of process.argv.slice(2)){
  const data=JSON.parse(fs.readFileSync(file,'utf8'));
  for(const r of data.battles){
    const f=B.fight(r.spec,B.enemy(B.nodes[r.node].type));
    for(const input of r.inputs)f.advance(input.t).click(input.uid);
    f.advance(Math.ceil(r.t)+1);assert.ok(f.done);
    assert.equal(r.win,f.win);assert.equal(r.reason,f.reason);assert.equal(r.t,f.t);
    assert.equal(r.left,f.me.hp);assert.deepEqual(r.me,f.me.ledger);assert.deepEqual(r.enemy,f.foe.ledger);
    assert.deepEqual(r.events,JSON.parse(JSON.stringify(f.events)));
    console.log(file,r.node,f.t.toFixed(3),f.reason,f.win?'win':'loss',f.events.length,'events OK');
  }
}
