// Evaluate same-entry mechanisms in ordinary reachable runs. No replacement below
// appears in a reward pool. Physical removal and disabling a special effect are different tests.
import assert from 'node:assert/strict';
import { B, seedAt, makeRunner, fmt, operate, routes } from './r1.mjs';
import { families, runBuild, identify } from './builds.mjs';
import { control } from './pairs.mjs';
import { offers } from './offers.mjs';
import { writeSync } from 'node:fs';

const blank=new Map();
function quiet(n) {
  if (!blank.has(n)) {
    const id=B.cards.length,c=B.cards[n];
    B.cards.push({...c,n:id,id:'T084-control-'+n,tide:400+id,bells:0});
    blank.set(n,id);
  }
  return blank.get(n);
}
export function change(hero,tag,kind) {
  const spec=structuredClone(hero);
  const [a,b]=families[tag];
  for (const p of spec.items) {
    if (!p.x) continue;
    if (kind==='left'&&a.includes(p.n)||kind==='right'&&b.includes(p.n)) { p.x=p.y=0; continue; }
    if (kind==='off' || kind==='payoff') {
      if (tag==='point'&&b.includes(p.n)) p.pierce=-(B.cards[p.n].pierce||0);
      if (tag==='crush'&&b.includes(p.n)) p.surge=-B.cards[p.n].surge;
      if (tag==='shell'&&b.includes(p.n)) p.n=quiet(p.n);
      if (tag==='pump'&&a.includes(p.n)) p.drain=-B.cards[p.n].drain;
      if (tag==='chime'&&kind==='off'&&a.includes(p.n)) p.n=quiet(p.n);
      if (tag==='chime'&&kind==='payoff'&&[40,41].includes(p.n)) p.n=quiet(p.n);
    }
  }
  return spec;
}
export function simulate(spec,enemy,cfg=control) {
  const g=operate(B.fight(spec,enemy),cfg);
  return {w:g.win,h:fmt(g.me.hp),e:fmt(g.foe.hp),t:fmt(g.t)};
}
export function contrast(f,goal) {
  const {spec,enemy,battle:b}=f;
  const main=simulate(spec,enemy);
  assert.deepEqual(main,{w:b.win,h:b.hp,e:b.enemy,t:b.time});
  const off=change(spec,goal,'off');
  const raw=s=>B.preview(s).groups.map(g=>[g.id,g.cap,g.hit,g.shield,g.grid]);
  assert.deepEqual(raw(off),raw(spec));
  const result={main,off:simulate(off,enemy),left:simulate(change(spec,goal,'left'),enemy),
    right:simulate(change(spec,goal,'right'),enemy)};
  if (goal==='chime'&&spec.items.some(p=>p.x&&[40,41].includes(p.n)))
    result.payoff=simulate(change(spec,goal,'payoff'),enemy);
  return {id:f.id,hp:f.hp,layout:spec.items.filter(p=>p.x).map(p=>[p.n,p.x,p.y,p.r]),
    fired:b.detail.did.includes(goal),...result};
}

export function pairs(series,n,paths) {
  const play=makeRunner(25000,identify);
  const visited=new Set();
  for(let j=0;j<n;j++) for (const path of paths) {
    const seed=seedAt(series,j);
    const list=offers(seed,path);
    for (const kit of ['bell','guard']) for(const goal of Object.keys(families)) {
      const pol={kit,goal,leaveDry:true};
      const r=runBuild(play,seed,path,pol,{trace:true});
      for (const v of r.visits) if (v.offer) assert.deepEqual(v.offer,list.find(e=>e.id===v.id).pool);
      let first=true;
      for (const f of r.fights) {
        if (!f.battle.detail.ready.includes(goal)) continue;
        if (!first && f.id!=='8A') continue;
        const key=[kit,goal,seed,...routes[path].slice(0,routes[path].indexOf(f.id)+1)].join('/');
        if (!visited.has(key)) {
          visited.add(key);
          writeSync(1,JSON.stringify({kit,goal,seed,path,first,...contrast(f,goal)})+'\n');
        }
        first=false;
      }
    }
  }
}

if (import.meta.main) pairs('role-test',64,[0,4,13,17,25,27,34]);
