// A real 5A fork, identical party, two valid next rooms. Only the first lower discharge differs.
import assert from 'node:assert/strict';
import { B, routes, makeRunner, seedAt, fmt, operate } from './r1.mjs';
import { identify, runBuild } from './builds.mjs';
import { sceneAt, reachable, delays, setting } from './threshold.mjs';
import { control } from './pairs.mjs';
import { writeSync } from 'node:fs';

export function bounded(spec,foe,wait,override={}) {
  let count=null;
  return operate(B.fight(spec,foe),{...control,...override},({me,g,foe})=>{
    if (!wait||g.bottom!==0||g.stat.used) return true;
    const lead=me.groups.find(a=>a.top===5);
    if (B.full(g)&&count==null) count=lead.stat.used;
    return (count!=null&&lead.stat.used>=count+2)||(me.shield>=6&&foe.shield<=0);
  });
}
export function twin(seed,path,tag,play=makeRunner(0,identify)) {
  assert.deepEqual(routes[path].slice(0,5),routes[path+1].slice(0,5));
  const fast=sceneAt(seed,path,tag,'6A',play);
  const dam=sceneAt(seed,path+1,tag,'6B',play);
  assert.deepEqual(fast.spec,dam.spec);
  return {fast,dam};
}
export function outcome(g) {
  return g.win?fmt(g.me.hp):-fmt(g.foe.hp);
}
export function readPair(seed,path,tag,fast,dam) {
  const spec=fast.spec;
  const board=spec.items.filter(p=>p.x).map(p=>[p.n,p.x,p.y,p.r]);
  const outputs={};
  for (const [label,foe] of [['rush',fast.enemy],['dam',dam.enemy]]) for (const wait of [false,true]) {
    const tests=delays.map(lag=>outcome(bounded(spec,foe,wait,{lag})));
    outputs[label+(wait?'Hold':'Tap')]=tests;
  }
  return {seed,path,tag,hp:fast.hp,max:fast.max,board,...outputs};
}
if (import.meta.main) {
  const play=makeRunner(30000,identify), seen=new Set();
  for (let i=0;i<96;i++) for (const path of [0,4,11,18,25]) for (const tag of ['thin-shell','thin-pivot','guard-shell']) {
    const seed=seedAt('fork-control',i);
    // Earlier losses are allowed. Do not fabricate an entrance to either battle.
    const get=(index,id)=>runBuild(play,seed,index,setting(tag),{trace:true}).fights.find(v=>v.id===id);
    const fast=get(path,'6A');
    if (!fast||!reachable(fast.spec)||!fast.spec.items.some(p=>p.y===1&&p.n===49)) continue;
    const dam=get(path+1,'6B');
    assert(dam);
    if (JSON.stringify(fast.spec)!==JSON.stringify(dam.spec)) continue;
    const key=JSON.stringify([fast.hp,fast.max,fast.spec.items.filter(p=>p.x)]);
    if(seen.has(key)) continue;
    seen.add(key);
    writeSync(1,JSON.stringify(readPair(seed,path,tag,fast,dam))+'\n');
  }
}
