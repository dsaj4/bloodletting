// Families are fixed before observing the fight. Count both possession and witnessed interactions.
import assert from 'node:assert/strict';
import { B, makeRunner, seedAt, routes, fmt } from './r1.mjs';
import { a2, travel, preference, grid } from './tide.mjs';
import { control } from './pairs.mjs';
import { record, all, noShop, sample } from './rounds.mjs';
import { writeSync } from 'node:fs';

export const families={
  chime:[[37,38,39,58,75],[27,40,41,52]],
  crush:[[21,31,33,54,56],[47]],
  shell:[[18,26,28,30,32,39,43,46,55,77],[49,50,51,52]],
  pump:[[42,43,45],[44]],
  point:[[21,31,33,54,56],[34,9]],
};
const names=Object.keys(families);
const contains=(ids,k)=>k.some(n=>ids.includes(n));
const test=(ids,name)=>families[name].every(group=>contains(ids,group));
export const complete=ids=>names.filter(name=>test(ids,name));
const strong=new Set([21,31,33,54,56]);
const risky=new Set([23,27,33,36,38,42,43,45]);
const w=p=>B.dimensions({...p,r:+(B.cards[p.n].h>1)})[0];

export function value(n,items,pol) {
  let weight=preference(n,items,'free');
  const ids=items.map(p=>p.n);
  const {goal}=pol;
  if (goal==='pivot') {
    // Take the partner of something already owned, even if it changes the initial direction.
    for (const name of names) if (test([...ids,n],name)&&!test(ids,name)) {
      weight+=8;
      break;
    }
  } else if (families[goal]?.some(group=>group.includes(n))) {
    weight+=9;
    if (test([...ids,n],goal)&&!test(ids,goal)) weight+=7;
  }
  if (pol.skipWater && risky.has(n) && ![27,42,43,45].includes(n)) weight-=7;
  return weight;
}
function chooseLead(active,type,pol) {
  const second=active.find(p=>p.uid===2);
  const first=active.find(p=>p.uid===1);
  const regular=(pol.kit==='guard'||['elite','boss'].includes(type))?second:first;
  const special=ns=>ns.map(n=>active.find(p=>p.n===n)).find(Boolean);
  const available=active.map(p=>p.n);
  const plan=pol.goal==='pivot'?complete(available)[0]:pol.goal;
  if (pol.top==='first' && first) return first;
  if (pol.top==='second' && second) return second;
  if (pol.top==='natural') {
    const p=special([25,37,35,51,58]);
    if (p) return p;
  }
  if (plan==='chime') {
    const p=special([37,58,75]);
    if (p) return p;
  }
  if (plan==='shell') {
    const p=special([77,26,46,18,55,28]);
    if (p) return p;
  }
  return regular??first??second??active.find(p=>B.cards[p.n].cap===4)??active[0];
}
export function plan(hero,type,pol) {
  if (pol.original) return grid(hero,type,pol);
  assert.equal(hero.heart+hero.bottle,0);
  const active=hero.items.filter(p=>!B.cards[p.n].relic);
  const upper=chooseLead(active,type,pol);
  const positions=[[upper.uid,3,5,+(B.cards[upper.n].h>1)]];
  const ids=active.map(p=>p.n);
  const combos=complete(ids);
  const priority=pol.goal==='pivot'?combos[0]:pol.goal;
  const prefer=p=>value(p.n,hero.items,pol)+(p.hit||0)*2+
    (families[priority]?.some(group=>group.includes(p.n))?7:0)+
    (['elite'].includes(type)&&[34,9].includes(p.n)?7:0);
  const keep=p=> {
    if (p.uid===upper.uid||prefer(p)<5) return false;
    if (pol.leaveDry && risky.has(p.n)) {
      if (priority==='pump'&&[42,43,45].includes(p.n)&&ids.includes(44)) return true;
      if (priority==='chime'&&[27,38].includes(p.n)&&test(ids,priority)) return true;
      return false;
    }
    return true;
  };
  if (pol.highPump&&test(ids,'pump')) {
    const hook=active.find(p=>p.n===44);
    const pump=active.filter(p=>[42,43,45].includes(p.n)).sort((a,b)=>w(a)-w(b))[0];
    positions.splice(0,1,[hook.uid,3,5],[pump.uid,4,5,+(B.cards[pump.n].h>1)]);
  }
  const bottom=active.filter(p=>!positions.some(a=>a[0]===p.uid)&&
    (keep(p)||p.uid===upper.uid)).sort((a,b)=>prefer(b)-prefer(a)||a.uid-b.uid);
  let x=1;
  // Keep a single merged group by default, intentionally allowing the last cell to remain open.
  for (const p of bottom) {
    if (x+w(p)-1>(pol.width??4)) continue;
    positions.push([p.uid,x,1,+(B.cards[p.n].h>1)]);
    x+=w(p);
  }
  if (pol.separate && positions.length===3 && type==='elite') {
    const p=hero.items.find(p=>p.uid===positions[2][0]);
    positions[2][1]=6-w(p);
  }
  return positions;
}

export function identify(g) {
  const ids=g.me.groups.map(gr=>gr.parts.map(p=>p.n));
  const tags=complete(ids.flat());
  const picked=g.events.filter(e=>e.type==='fire'&&e.side===0);
  const voice=g.events.filter(e=>e.type==='bell'&&e.side===0);
  const fires=picked.map(e=>[e,g.me.byId[e.uid].parts.map(p=>p.n)]);
  const ready=tags.filter(tag=> {
    if (!['crush','point','pump'].includes(tag)) return true;
    return ids.some(parts=>test(parts,tag));
  });
  const fired=unique(fires.flatMap(([,parts])=>parts));
  let from=[];
  let struckBell=false;
  for (const e of g.events) if (e.side===0) {
    if (e.type==='fire') from=g.me.byId[e.uid].parts.map(p=>p.n);
    if (e.type==='bell'&&e.hit>0&&
        (e.cause==='tap'&&from.includes(40) || e.cause==='quake'&&contains(from,[27,52]))) struckBell=true;
  }
  // Copper bells may ring on an enemy activation even without a second piece. Require
  // a manual knock, a quake on a full target or spending actual bells for the chime pairing.
  const did=ready.filter(name=>{
    if (!test(fired,name)) return false;
    switch(name) {
      case 'chime':return struckBell||
        fires.some(([e,parts])=>e.picked>0&&parts.includes(41));
      case 'crush':return fires.some(([e,parts])=>e.wet&&e.hit>0&&test(parts,name));
      case 'point':return fires.some(([e,parts])=>e.pierce&&e.hit>0&&test(parts,name));
      case 'shell':return fires.some(([e])=>e.shell);
      case 'pump':return fires.some(([e,parts])=>e.drain>3&&test(parts,name));
    }
  });
  const count=(ar,fn)=>fmt(ar.reduce((s,e)=>s+fn(e),0));
  return {tags,ready,did, upper:g.me.groups.find(a=>a.top===5)?.parts[0].n,
    rings:count(voice,e=>e.damage), shell:count(picked,e=>+e.shell),
    heavy:fires.some(([e,ns])=>e.wet&&e.hit>=12&&ns.some(n=>strong.has(n))),
    blocked:count(picked,e=>e.blocked),casts:picked.length};
}
export function runBuild(play,seed,path,pol,hooks={}) {
  return travel(play,seed,path,{tune:a2,control,...pol},{grid:plan,value,...hooks});
}
const unique=a=>[...new Set(a)];
export function entry(run) {
  const pact=v=>v.pact?(v.id==='2B'?[9]:[12,17]):[];
  const got=run.visits.flatMap(v=>v.pick?[v.pick]:v.bought?[v.bought]:pact(v));
  const offered=run.visits.flatMap(v=>v.offer??pact(v));
  const first=run.fights[0].battle.detail;
  const start=first.upper===74||first.upper===75?[74,75]:[76,77];
  const details=run.fights.map(v=>v.battle.detail);
  const result=record(run);
  return {...result,seen:complete([...start,...offered]),bag:complete([...start,...got]),
    show:unique(details.flatMap(a=>a.tags)),ready:unique(details.flatMap(a=>a.ready)),
    did:unique(details.flatMap(a=>a.did)),first:run.fights[0].pick,got,
    upper:details.map(a=>a.upper),effect:details.map(a=>a.did),
    triggered:details.map(a=>[a.rings,a.shell,+a.heavy,a.blocked])};
}
export function programs() {
  const variants={
    raw:{original:true},same:{top:'second'},read:{},leave:{leaveDry:true}, skip:{skipWater:true,leaveDry:true},
    dryFirst:{leaveDry:true,mode:'stop'}, fresh:{top:'natural',leaveDry:true},
    split:{separate:true,leaveDry:true}, mixed:{mode:'mixed',leaveDry:true},blood:{pact:true,leaveDry:true},
    pivot:{goal:'pivot',leaveDry:true},flex:{goal:'pivot'},
    ...Object.fromEntries(names.map(goal=>[goal,{goal,leaveDry:true}])),
  };
  const cases={};
  for (const kit of ['bell','guard']) for(const [key,p] of Object.entries(variants))
    cases[kit+'-'+key]={kit,...p};
  return cases;
}
export function fleet(series,n,cases,paths=all) {
  const play=makeRunner(30000,identify);
  writeSync(1,JSON.stringify({series,count:n,paths,noShop,policies:cases})+'\n');
  for(let j=0;j<n;j++) for (const path of paths) {
    const seed=seedAt(series,j),scores={};
    for (const [k,p] of Object.entries(cases)) {
      const result=entry(runBuild(play,seed,path,p));
      for(const [a,b] of [['seen','bag'],['bag','show'],['show','ready'],['ready','did']])
        assert(result[b].every(x=>result[a].includes(x)),k+' '+a+'/'+b);
      scores[k]=result;
    }
    writeSync(1,JSON.stringify({seed,path,scores})+'\n');
  }
}
if (import.meta.main) fleet('family-dev',16,programs(),sample);
