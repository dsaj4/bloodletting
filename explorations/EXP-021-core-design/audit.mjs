// Fixed opening checks, route topology, and first-stage battery.
import assert from 'node:assert/strict';
import {B, routes, seedAt, fmt, makeRunner, operate, describe, place} from './r1.mjs';
import {sail, fixed} from './sail.mjs';

const keys = (arr,k) => arr.filter(v=>v[k]).length;
const countBy = (arr,get) => {
  const bins={};
  for (const x of arr) {const name=get(x); bins[name]=(bins[name]||0)+1;}
  return bins;
};
const median = a => {
  const s=a.slice().sort((x,y)=>x-y);
  return s.length ? fmt((s[(s.length-1)>>1]+s[s.length>>1])/2) : null;
};

const openingSet = ['original','bare','dry','high','slide','fused','split','wet'];
const seed = 24;
const simple = (fixed,control) => ({fixed,mode:'none',control});
export function auditStart(play) {
  const timing = {};
  for(const lag of [100,200,300,400,450,550]){
    const compare={};
    for(const name of openingSet){
      const runs=routes.map((p,i)=>sail(play,seed,i,simple(name,{lag})));
      compare[name]={wins:keys(runs,'win'),end:countBy(runs,r=>r.rows.at(-1).id)};
    }
    for (const name of ['original','slide']) {
      for (const method of ['half','pass']) {
        const runs=routes.map((p,i)=>sail(play,seed,i,simple(name,{lag,method})));
        compare[name+'-'+method]={wins:keys(runs,'win')};
      }
    }
    timing[lag]=compare;
  }
  const trace={};
  for(const name of openingSet) {
    const r=new B.Run(seed);
    place(r,fixed[name]);
    trace[name]=Object.fromEntries(Object.keys(B.enemyInfo).map(k=>{
      const g=operate(B.fight(r.hero,B.enemy(k)));
      return [k,{...describe(g),inputs:g.inputs.map(x=>[fmt(x.t),x.uid]),
        warnings:g.events.filter(e=>e.side===1 && e.type==='warn').map(e=>[fmt(e.t),fmt(e.at)])}];
    }));
  }
  const battles=p=>p.filter(id=>B.enemyInfo[B.nodes[id].type]);
  return {
    battles:countBy(routes,p=>battles(p).length),
    at: Object.fromEntries(Object.keys(B.nodes).filter(id=>B.enemyInfo[B.nodes[id].type])
      .map(id=>[id,countBy(routes.filter(p=>p.includes(id)),p=>battles(p).indexOf(id)+1)])),
    timing,trace
  };
}

export function compareSeeds(play,seeds,policy,overrides={}) {
  const fights=[], runs=[],cond={};
  for (const seed of seeds) {
    const wins=[];
    for (const i of routes.keys()) {
      const s=sail(play,seed,i,policy,{trace:true,...overrides});
      runs.push(s.win);
      if (s.win) wins.push(i);
      for(const f of s.rows) {
        const board=f.spec.items.filter(p=>p.x);
        const equipped=board.filter(p=>p.uid>3 && !B.cards[p.n].relic);
        const facts={...f,landed:f.used.some(id=>id>3),newActive:equipped.length>0,
          only:f.usedKinds.length>0 && f.usedKinds.every(n=>n===5),crowd:board.length};
        const bucket=f.id+'-'+f.count;
        (cond[bucket]??=[]).push(facts);
        fights.push(facts);
      }
    }
    (cond.bySeed??=[]).push({seed,wins});
  }
  const nodeStats=rows=>({
    n:rows.length,win:keys(rows,'win'),usedNew:keys(rows,'landed'),equippedNew:keys(rows,'newActive'),
    onlyHammer:keys(rows,'only'),hpIn:median(rows.map(f=>f.entry)),hpOutWin:median(rows.filter(f=>f.win).map(f=>f.hp)),
    inputs:median(rows.map(f=>f.actions)),duration:median(rows.map(f=>f.time)),density:median(rows.map(f=>f.peak)),
    board:median(rows.map(f=>f.crowd)),first:median(rows.map(f=>f.hit).filter(t=>t!==null))
  });
  const {bySeed,...nodes}=cond;
  return {n:runs.length,wins:runs.filter(Boolean).length,bySeed,
    nodes:Object.fromEntries(Object.keys(nodes).sort().map(k=>[k,nodeStats(nodes[k])])),
    all:nodeStats(fights),boss:nodeStats(fights.filter(f=>f.id==='8A')),
    after:fights.filter(f=>f.count>1).length,byRoute:routes.map((p,i)=>runs.filter((w,j)=>j%35===i&&w).length)};
}

export const policies={
  wetFirst:{school:'feed',mode:'first'}, wetZero:{school:'feed',mode:'zero'},
  wetMixed:{school:'feed',mode:'mixed'}, wetGuard:{school:'brace',mode:'zero'},
  wetBell:{school:'chime',mode:'zero'}, wetSpare:{school:'spare',mode:'zero'},
  wetClear:{school:'clear',mode:'zero'}, clearSlow:{school:'clear',mode:'zero',control:{lag:450}},
  clearFast:{school:'clear',mode:'zero',control:{lag:100}},
  clearLost:{school:'clear',mode:'zero',control:{miss:2}},
  wetFast:{school:'feed',mode:'zero',control:{lag:100}},
  wetSlow:{school:'feed',mode:'zero',control:{lag:450}},
  wetLost:{school:'feed',mode:'zero',control:{miss:2}},
  stop:{school:'split',mode:'first'}, zero:{school:'split',mode:'zero'},
  mixed:{school:'split',mode:'mixed'}, collect:{school:'collect',mode:'zero'},
  hand:{school:'hand',mode:'zero'}, handHalf:{school:'hand',mode:'zero',control:{method:'half'}},
  bell:{school:'bell',mode:'zero'}, guard:{school:'guard',mode:'zero'},
  slow:{school:'split',mode:'zero',control:{lag:450}},
  fast:{school:'split',mode:'zero',control:{lag:100}},
  lost:{school:'split',mode:'zero',control:{miss:2}},
};

if (import.meta.main) {
  const [series='explore',num='12',...part]=process.argv.slice(2);
  const play=makeRunner(24000);
  const seeds=Array.from({length:+num},(_,i)=>seedAt(series,i));
  const report={series,seeds};
  if (!part.length || part.includes('start')) report.start=auditStart(play);
  for(const [name,policy] of Object.entries(policies)){
    if (part.length && !part.includes(name)) continue;
    report[name]=compareSeeds(play,seeds,policy);
    console.error(name,report[name].wins,report[name].n,play.size());
  }
  assert(Object.keys(report).length>2);
  console.log(JSON.stringify(report));
}
