import assert from 'node:assert/strict';
import { B, fmt, operate, seedAt } from '../r1.mjs';
import { bounded, outcome } from '../twins.mjs';
import { labSample } from './sample.mjs';
import { round, formation } from './round.mjs';

const {hero,enemies}=labSample();
assert.deepEqual(formation(B,hero),hero);
const valid=[];
for(const upper of [2,3,4,5]) for(const away of [0,2,3,4,5].filter(v=>v!==upper)){
  const spec=formation(B,hero,upper,away);
  const results=[];
  for (const foe of Object.values(enemies)) {
    const test=round(B,spec,foe,false);
    while (!test.game.done) test.step();
    const base=operate(B.fight(spec,foe),{lag:0,gap:0,wind:300});
    assert.deepEqual(test.game.events,base.events);
    results.push(outcome(test.game));
  }
  if (results.every(v=>v>0)) valid.push([upper,away,results]);
}
assert.deepEqual(valid.map(x=>x.slice(0,2)),[[3,2],[3,5]]);
console.log('automatic outcomes',valid);

for (const [id,foe] of Object.entries(enemies)) {
  const waiting=round(B,hero,foe);
  while (!waiting.game.done) {
    if (!waiting.available()) assert.equal(waiting.commit(),false);
    waiting.step();
  }
  assert(!waiting.first&&!waiting.game.win);
  const ranges=[];
  // Check every tick from first input through death without an input.
  for (let k=waiting.offer.frame;k<waiting.tick;k++) {
    const test=round(B,hero,foe);
    while (test.tick<k) test.step();
    assert(test.commit());
    assert(!test.commit());
    while (!test.game.done) test.step();
    const g=test.game;
    assert(g.inputs.filter(p=>p.uid===test.lower.id).length===test.stamps.filter(p=>p.low).length);
    if (test.first) {
      const elapsed=Math.round(test.first.t*120);
      const ready=g.events.find(e=>e.type==='ready'&&e.side===0&&e.uid===test.lower.id);
      assert(elapsed>=Math.ceil(ready.t*120-1e-7)+36);
      assert(elapsed>=k);
    }
    const ref=B.fight(hero,foe);
    for (const press of g.inputs) {
      ref.advance(press.t);
      assert(ref.click(press.uid));
    }
    ref.advance(120);
    assert.deepEqual(ref.events,g.events);
    if (ranges.at(-1)?.win!==g.win) ranges.push({win:g.win,first:k,last:k});
    ranges.at(-1).last=k;
  }
  const pass=ranges.filter(r=>r.win);
  assert(pass.length===1&&pass[0].last-pass[0].first>=120);
  console.log(id,'inputs',waiting.tick-waiting.offer.frame,ranges.map(p=>[p.win,p.first,p.last,fmt(p.first/B.HZ),fmt(p.last/B.HZ)]));
  for (const wait of [false,true]) {
    const normal=bounded(hero,foe,wait);
    let wobble=0;
    for(let i=0;i<32;i++) {
      const game=bounded(hero,foe,wait,{lag:450,jitter:200,gap:400,rng:seedAt('trial',i)});
      if (game.win!==normal.win) wobble++;
    }
    assert(!wobble);
    const misses=[1,2,3,4,5,6,7].filter(miss=>bounded(hero,foe,wait,{miss}).win!==normal.win);
    console.log(id,wait?'bounded':'early',outcome(normal),'flips if missed',misses);
  }
}
