// Same-entry probes without any offer or path weights. New pieces are placed legally,
// but the artificial entry health and paired alternatives are diagnostic, not run histories.
import assert from 'node:assert/strict';
import { B, operate, fmt } from './r1.mjs';
import { a2, tune } from './tide.mjs';
import { beat } from './validate.mjs';
import { writeSync } from 'node:fs';

export const pool = B.cards.filter(c=>c&&['C','D'].includes(c.pool)).map(c=>c.n);
export const control={...beat,lag:450};
export const entries={'2C':[51,60],'3A':[51,60],'3B':[51,60],'6A':[54,66],'6B':[54,66],'8A':[66,66]};
export function scene(top,base,extra,id,{split=false,noShield=false,enemy=a2}={}) {
  const [hp,max]=entries[id], pieces=[[top,3,5]];
  let cursor=1;
  for (const n of [base,extra]) {
    if (!n) continue;
    const c=B.cards[n],r=+(c.h>1);
    const w=B.dimensions({n,r})[0];
    if (cursor+w-1>5||split&&cursor+w-1>=5) return null;
    pieces.push([n,split&&n===extra?6-w:cursor,1,r]);
    cursor+=w;
  }
  const hero=B.loadout(0,0,pieces,max-60);
  hero.hp=hp;
  if (noShield) hero.items[0].shield=-1;
  for(const p of hero.items) if (p.n===25) p.hit=enemy.fork||0;
  const foe=B.enemy(B.nodes[id].type);
  tune(foe,id,enemy);
  return {hero,foe};
}
export function battle(hero,foe,cfg=control) {
  return operate(B.fight(hero,foe),cfg);
}
export function notes(g) {
  const f=g.events.filter(e=>e.type==='fire'&&e.side===0);
  const amount=(es,key)=>fmt(es.reduce((s,e)=>s+(e[key]||0),0));
  const bell=g.events.filter(e=>e.type==='bell'&&e.side===0);
  const first=f.find(e=>e.wet);
  return {w:g.win,h:fmt(g.me.hp),e:fmt(g.foe.hp),s:fmt(g.me.ledger.absorbed),t:fmt(g.t),wet:first?fmt(first.t):null,
    hit:amount(f,'damage'),heal:amount(f,'healed'),blocked:amount(f,'blocked'),bell:amount(bell,'damage'),
    spent:amount(f,'picked'),shell:f.filter(e=>e.shell).length,
    bellCount:bell.length,pump:amount(f,'drain'),fired:g.me.groups.filter(g=>g.stat.used).flatMap(g=>g.parts.map(p=>p.n))};
}
export function probe(upper,low,extra,id,adjust={}) {
  const s=scene(upper,low,extra,id,adjust);
  assert(s);
  return notes(battle(s.hero,s.foe,adjust.control));
}
export function variants(n,id) {
  return {
    guard:probe(77,76,n,id), needle:probe(76,77,n,id), knife:probe(74,75,n,id), bell:probe(75,74,n,id),
    remove:probe(77,0,n,id), apart:probe(77,76,n,id,{split:true}),
    fault:probe(77,76,n,id,{noShield:true}), replace:probe(74,76,n,id),
    noNew:probe(77,76,0,id),
  };
}
if (import.meta.main) for(const id of Object.keys(entries)) for(const n of pool) {
  writeSync(1,JSON.stringify({id,n,results:variants(n,id)})+'\n');
}
