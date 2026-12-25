import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import { B, makeRunner, operate, routes, seedAt } from './r1.mjs';
import { sail, options, fixed } from './sail.mjs';

const play = makeRunner();
const clean = makeRunner(0);
const pilots = [
  {fixed:'bare',mode:'none'}, {fixed:'wet',mode:'none'},
  {school:'split',mode:'zero'}, {school:'feed',mode:'zero'},
];
for (const [i,policy] of pilots.entries()) {
  const path = [5,27,0,4][i];
  const full = sail(clean, 24, path, policy);
  for (let rep=0;rep<2;rep++){
    const short=sail(play,24,path,policy);
    assert.deepEqual(short.visits,full.visits);
    assert.deepEqual(short.rows,full.rows);
    assert.deepEqual(short.run.hero,full.run.hero);
    assert.equal(short.win,full.win);
  }
  for (const record of full.run.battles){
    const g = B.fight(record.spec,B.enemy(B.nodes[record.node].type));
    for(const {t,uid} of record.inputs) {
      g.advance(t);
      assert(g.click(uid));
    }
    g.advance(120);
    assert.deepEqual(g.events,record.events);
  }
  if (process.argv[2]) writeFileSync(process.argv[2]+'/route-'+i+'.json',
    JSON.stringify({seed:24,path:full.run.path,battles:full.run.battles}));
  console.log('replay',i,full.run.path.join(' '),full.win,
    full.run.battles.reduce((n,b)=>n+b.events.length,0));
}
const rest = new B.Run(24);
rest.receive(25);
rest.stage='rest';
rest.hero.items.at(-1).x=1;
rest.hero.items.at(-1).y=1;
assert.deepEqual(options(rest).filter(o=>o.n===25).map(o=>o.key),['shield']);
assert.equal(new Set(routes.map(p=>p.join(' '))).size,35);
assert.equal(new Set(['explore','confirm-a','confirm-b'].flatMap(
  s=>Array.from({length:64},(_,i)=>seedAt(s,i)))).size,192);
for(const [lag, expected] of [[100,35],[300,35],[450,15]]){
  for (const [name,n] of [['wet',expected],['bare',23],['dry',23]]) {
    const passed=routes.filter((p,i)=>sail(play,24,i,{mode:'none',fixed:name,control:{lag}}).win);
    assert.equal(passed.length,n);
  }
}
// A simulated slow click cannot trigger a second vessel in the same frame.
for(const method of ['tap','half','pass','warn']) {
  const r=new B.Run(24);
  const g=operate(B.fight(r.hero,B.enemy('boss')), {method,lag:300,gap:250});
  assert(g.inputs.every((a,i)=>!i || a.t-g.inputs[i-1].t>=.25-1e-8));
}
assert.ok(fixed.original);
console.log('r1 checks passed');
