// Compare two readable cues on real first-activation opportunities. Drop repeated
// pre-fight states before counting. Record all switches, including negative ones.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B, seedAt, makeRunner } from './r1.mjs';
import { runBuild, identify } from './builds.mjs';
import { a2 } from './tide.mjs';
import { deltas } from './kit-test.mjs';
import { runAction, stat } from './decisions.mjs';

export function setting(tag) {
  const [style,goal]=tag.split('-');
  return {goal,kit:style==='thin'?'guard':style,leaveDry:true,
    tune:style==='thin'?{...a2,kitDelta:deltas.guard.thin}:a2};
}
export function sceneAt(seed,path,tag,id,play=makeRunner(0,identify)) {
  const q=runBuild(play,seed,path,setting(tag),{trace:true});
  const v=q.fights.find(f=>f.id===id);
  assert(v);
  return v;
}
export const reachable=(spec)=>B.preview(spec).groups.some(g=>g.top===5&&g.shield>=2&&g.cap===4);
export const delays=[100,300,450,600,750];
const shell=[49,50,51,52];

export function variants(f) {
  const output={};
  for (const m of ['tap','saveFirst','bow','afterCharge','wall']) {
    output[m]=delays.map(lag=>{
      const s=stat(runAction(f.spec,f.enemy,m,{lag}));
      return s.w?s.h:-s.e;
    });
  }
  return output;
}
export function scan() {
  const play=makeRunner(22000,identify), seen=new Set();
  for(let j=0;j<48;j++) for(const path of [0,4,13,17,25,27,34]) {
    const seed=seedAt('shell-confirm',j);
    for (const style of ['thin','guard','bell']) for(const goal of ['shell','pivot']) {
      const tag=style+'-'+goal;
      const run=runBuild(play,seed,path,setting(tag),{trace:true});
      for (const f of run.fights) {
        const {spec,id}=f;
        if (!['3B','6A','6B','8A'].includes(id)||!reachable(spec)) continue;
        const items=spec.items.filter(p=>p.x);
        const target=items.filter(p=>p.y===1&&shell.includes(p.n)).map(p=>p.n);
        if (!target.length) continue;
        const layout=items.map(p=>[p.n,p.x,p.y,p.r,p.shield||0]);
        const key=JSON.stringify([id,layout,spec.hp,spec.max]);
        if (seen.has(key)) continue;
        seen.add(key);
        const results=variants(f);
        assert.equal(results.tap[2]>0,f.battle.win);
        writeSync(1,JSON.stringify({seed,path,tag,id,hp:f.hp,target,layout,...results})+'\n');
      }
    }
  }
}
if (import.meta.main) scan();
