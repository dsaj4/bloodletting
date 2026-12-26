// Keep exactly the same four or five pieces when moving the pump upstairs.
// Repack the rest into the merged base. Play the observed lower placement again for parity.
import assert from 'node:assert/strict';
import { B, makeRunner, seedAt, fmt } from './r1.mjs';
import { families, runBuild, identify } from './builds.mjs';
import { battle, notes } from './pairs.mjs';
import { writeSync } from 'node:fs';

export function switchIntake(hero) {
  const after=structuredClone(hero);
  const board=after.items.filter(p=>p.x);
  const hook=board.find(p=>p.n===44);
  const pump=board.find(p=>families.pump[0].includes(p.n));
  Object.assign(hook,{x:3,y:5});
  Object.assign(pump,{x:4,y:5});
  let x=1;
  for (const p of board.filter(p=>p!==hook&&p!==pump).sort((a,b)=>a.x-b.x)) {
    Object.assign(p,{x,y:1});
    x+=B.dimensions(p)[0];
  }
  assert.deepEqual(board.map(p=>p.n),hero.items.filter(p=>p.x).map(p=>p.n));
  for (const h of [hero,after]) assert.equal(B.preview(h).groups.length,2);
  return after;
}
function assess(spec,enemy) {
  const g=battle(spec,enemy);
  const f=g.events.filter(e=>e.type==='fire'&&!e.side&&e.wet);
  const n=notes(g);
  return {w:n.w,h:n.h,e:n.e,releases:f.length,drain:n.pump,first:n.wet,
    counts:g.me.groups.map(a=>[a.parts.map(p=>p.n),a.stat.used]),end:fmt(g.t)};
}
if (import.meta.main) {
  const play=makeRunner(10000,identify),seen=new Set();
  for(let i=0;i<40;i++) for(const kit of ['bell','guard']) for(let path=0;path<35;path++) {
    const seed=seedAt('family-confirm',i);
    const r=runBuild(play,seed,path,{kit,goal:'pump',leaveDry:true},{trace:true});
    for (const f of r.fights) {
      if (!f.battle.detail.ready.includes('pump')) continue;
      const layout=f.spec.items.filter(p=>p.x).map(p=>[p.n,p.x,p.y,p.r]);
      const key=JSON.stringify([layout,f.spec.hp,f.spec.max,f.id]);
      if (seen.has(key)) continue;
      seen.add(key);
      const low=assess(f.spec,f.enemy), high=assess(switchIntake(f.spec),f.enemy);
      assert.equal(low.w,f.battle.win);
      writeSync(1,JSON.stringify({kit,path,seed,id:f.id,layout,hp:f.hp,low,high})+'\n');
    }
  }
}
