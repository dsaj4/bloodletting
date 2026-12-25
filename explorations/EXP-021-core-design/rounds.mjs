// A row is a complete run under a predeclared policy, not a simulated person.
import assert from 'node:assert/strict';
import { B, routes, makeRunner, seedAt, fmt } from './r1.mjs';
import { travel, a2 } from './tide.mjs';
import { writeSync } from 'node:fs';

export const sample=[0,4,7,13,15,17,24,25,27,34];
export const all=routes.map((_,i)=>i);
export const noShop=all.filter(i=>!routes[i].some(k=>B.nodes[k].type==='shop'));
export const variants={
  r1:{}, open:{first:44}, tide:a2,
  noFork:{...a2,fork:0}, noRush:{...a2,rush:54}, noDelay:{...a2,delay:0}, light:{...a2,boss:72},
};
export function firstPass() {
  const policies={};
  for(const kit of ['bell','guard']) for(const [k,tune] of Object.entries(variants)) {
    const b={kit,tune};
    policies[kit+'-'+k]=b;
    if (!['r1','open','tide'].includes(k)) continue;
    for (const [name,adjust] of Object.entries({
      mixed:{mode:'mixed'},fast:{control:{lag:100}},slow:{control:{lag:450}},
      swap:{layout:'swap'},split:{layout:'split'},short:{layout:'short'},
      one:{mode:'one'},stop:{mode:'stop'},gear:{mode:'gear'},grab:{mode:'grab',layout:'sweep'},
    })) policies[kit+'-'+k+'-'+name]={...b,...adjust};
  }
  return policies;
}
export function compact(v) {
  const b=v.battle;
  return [v.id,v.hp,v.max,b.hp,b.enemy,b.time,b.actions,b.usedKinds,v.pick??null,v.after,b.shield,b.heal];
}
export function record(run) {
  const {fights:f,win,visits,r}=run;
  assert.equal(win,r.report.win && r.node.type==='boss');
  assert(f.every(v=>v.battle.win||v===f.at(-1)));
  assert(f.every(v=>!v.offer||v.offer.every(n=>n<74)));
  assert(visits.every(v=>!v.offer||v.offer.every(n=>n<74)));
  assert(r.hero.items.every(p=>(p.hit||0)+(p.shield||0)<=1));
  return {win, f:f.map(compact), upgrades:visits.filter(v=>v.up||v.rest?.key).map(v=>v.up||v.rest),
    buys:visits.filter(v=>v.bought).map(v=>v.bought)};
}
export function runSet(series, count, policies, paths=sample, offset=0) {
  const play=makeRunner(34000);
  writeSync(1, JSON.stringify({series,offset,count,policies,paths,noShop})+'\n');
  for(let j=offset;j<offset+count;j++) {
    const seed=seedAt(series,j);
    for (const path of paths) {
      const scores={};
      for (const [key,pol] of Object.entries(policies)) {
        const hooks=pol.control?.jitter?{control:(r,id)=>({...pol.control,rng:seedAt(series+'-'+id,j)})}:{};
        scores[key]=record(travel(play,seed,path,pol,hooks));
        if (pol.mode==='gear'&&pol.temple==='skip') assert(scores[key].f.every(f=>f[2]===60));
      }
      writeSync(1,JSON.stringify({seed,path,scores})+'\n');
    }
  }
}
if (import.meta.main) runSet('tide-dev',12,firstPass());
