import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B, routes, seedAt, makeRunner, operate, fmt, planKey } from './r1.mjs';
import { runBuild, identify } from './builds.mjs';
import { signal } from './signals.mjs';
import { control } from './pairs.mjs';
import { deltas } from './kit-test.mjs';
import { a2 } from './tide.mjs';

export function runAction(spec,enemy,method='tap',overrides={}) {
  return operate(B.fight(spec,enemy),{...control,method,...overrides},signal);
}
export function stat(g) {
  const fired=g.events.filter(e=>e.side===0&&e.type==='fire');
  return {w:g.win,h:fmt(g.me.hp),e:fmt(g.foe.hp),t:fmt(g.t),actions:g.manual.length,
    blocked:fmt(fired.reduce((s,v)=>s+v.blocked,0)),wet:fired.filter(v=>v.wet).length};
}
export function policies() {
  const cases={};
  for(const kit of ['bell','guard']) for(const goal of ['pivot','chime','shell']) {
    cases[kit+'-'+goal]={kit,goal,leaveDry:true,
      tune:kit==='guard'?{...a2,kitDelta:deltas.guard.thin}:a2};
  }
  return cases;
}
export function entryCase(seed,path,policy,id) {
  const play=makeRunner(0,identify);
  const r=runBuild(play,seed,path,policies()[policy],{trace:true});
  const v=r.fights.find(f=>f.id===id);
  assert(v);
  return v;
}
export function survey(series,count,paths) {
  const play=makeRunner(22000,identify);
  const visited=new Set();
  for(let j=0;j<count;j++) for (const path of paths) {
    const seed=seedAt(series,j);
    for(const [policy,pol] of Object.entries(policies())) {
      const r=runBuild(play,seed,path,pol,{trace:true});
      for(const v of r.fights) {
        const {spec,enemy,id}=v;
        if (!['3B','6A','6B','8A'].includes(id)) continue;
        const key=JSON.stringify([planKey(spec),id]);
        if (visited.has(key)) continue;
        visited.add(key);
        const roster=spec.items.filter(p=>p.x).map(p=>p.n);
        const has=(...ids)=>roster.some(n=>ids.includes(n));
        let methods=['tap','lower','covered','enemyFirst','highWait','afterCharge','noLead','nearly'];
        if (has(41)) methods=methods.concat('keepBells','collectBells');
        if (has(27,46,52)) methods.push('waitCrack');
        if (has(49,50,51,52)) methods=methods.concat('shellFull','saveShell');
        const states=Object.fromEntries(methods.map(m=>[m,stat(runAction(spec,enemy,m))]));
        assert.equal(states.tap.w,v.battle.win);
        const layout=spec.items.filter(p=>p.x).map(p=>[p.n,p.x,p.y,p.r]);
        writeSync(1,JSON.stringify({seed,path,policy,id,layout,hp:v.hp,states})+'\n');
      }
    }
  }
}
if(import.meta.main)survey('judgment',16,[0,4,13,17,25,27,34]);
