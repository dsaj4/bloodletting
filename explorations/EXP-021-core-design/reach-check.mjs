// Recheck every displayed zero with the actual engine. Reconstruct the complete
// prefix without a fight cache and distinguish simultaneous depletion from rounding.
import assert from 'node:assert/strict';
import { makeRunner } from './r1.mjs';
import { branch,layouts,timed } from './reach.mjs';
import { load } from './reach-report.mjs';

const entries=load(process.argv[2]||'.tmp/t084-r1/reach.jsonl');
const runner=makeRunner(0);
const baseline=makeRunner(12000);
let ties=0,rows=0;
for(const row of entries) {
  if(row.stopped) continue;
  assert(!row.hold.some(pair=>pair.some(([v])=>v===0)));
  if(row.eligible) {
    const {spec,enemies}=branch(row.seed,row.path,row.tag,baseline);
    for(const [i,foe] of enemies.entries()){
      const [score,first]=timed(spec,foe);
      assert.equal(row.early[i],score);
      assert.notEqual(first,null);
    }
  }
  const zero=row.tries.filter(t=>t.slice(2).includes(0));
  if(!zero.length) continue;
  rows++;
  const {spec,enemies}=branch(row.seed,row.path,row.tag,runner);
  const all=[...layouts(spec)];
  for(const [up,away,...score] of zero) {
    const alt=all.find(a=>a.upper===up&&a.away===away);
    for(const i of [0,1]) if(!score[i]) {
      const [value]=timed(alt.spec,enemies[i]);
      assert(value===0);
      ties++;
    }
  }
}
console.log({rows,ties});
