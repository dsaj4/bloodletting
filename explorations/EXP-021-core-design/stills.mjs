// Exhaustive static positions for BOTH 1x1 samples, including one in the stash.
// Neither sample has a spout, so turning either piece cannot alter its flow.
import assert from 'node:assert/strict';
import { B, routes, makeRunner } from './r1.mjs';
import { travel, a2 } from './tide.mjs';

export function squares() {
  const points = [null];
  for (let x=1;x<=5;x++) for(let y=1;y<=5;y++) points.push([x,y]);
  const all=points.flatMap(a=>points.filter(b=>b!==a)
    .map(b=>[a&&[1,...a],b&&[2,...b]].filter(Boolean)));
  assert.equal(all.length,650);
  return all;
}
export function check(play,kit,tune,lag,plans=squares()) {
  const dist={}, top=[], pass=routes.map(()=>0);
  for (const fixed of plans) {
    let wins=0;
    for (let i=0;i<routes.length;i++) {
      const out=travel(play,1,i,{kit,tune,fixed,mode:'none',control:{lag}});
      assert.equal(out.win,out.r.report.win&&out.r.node.type==='boss');
      if (out.win) { wins++; pass[i]++; }
    }
    dist[wins]=(dist[wins]||0)+1;
    if (!top.length||wins>top[0].wins) top.length=0;
    if (!top.length||wins===top[0].wins) top.push({wins,fixed});
  }
  return {kit,tune,lag,dist,pass,ties:top.length,best:top[0]};
}
if (import.meta.main) {
  const play=makeRunner(50000);
  for (const kit of ['bell','guard']) for (const lag of [300,100,450]) {
    console.log(JSON.stringify(check(play,kit,a2,lag)));
  }
}
