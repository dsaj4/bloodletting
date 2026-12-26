// Requires the synthetic export from challenge.py, never reads a user's own log.
import {review} from './review.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const base=JSON.parse(readFileSync('.tmp/t084-r1/coverage-log.json','utf8'));
review(base);
const mods={
  version:o=>o.version='other',early:o=>o.fights[0].press.frame=1,late:o=>o.fights[1].press.frame=3000,
  result:o=>o.fights[0].win=true,shield:o=>o.layouts[2].matches[1].shots.at(-1).added=14,
  future:o=>o.fights[1].input.shown=1660,invalidBag:o=>o.layouts[0].stored=2,order:o=>o.fights.reverse().push(o.fights[0]),
  automatic:o=>o.layouts[0].matches[0].input={via:'key'}
};
for(const [name,mod] of Object.entries(mods)) { const l=structuredClone(base);mod(l);assert.throws(()=>review(l),name); }
console.log(Object.keys(mods),'rejected');
