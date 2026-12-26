// Distribution of opportunities under the actual r1 draw order. No battle output here.
// Replay the nodes as an offer generator under the explicit condition of reaching every node.
import assert from 'node:assert/strict';
import { B, routes, seedAt } from './r1.mjs';
import { families, complete } from './builds.mjs';
import { kits } from './tide.mjs';
import { noShop } from './rounds.mjs';

export function offers(seed,path) {
  const r=new B.Run(seed), list=[];
  for (const id of routes[path]) {
    assert(r.enter(id));
    if (r.stage==='prep') {
      if (id==='8A') break;
      r.stage='report';
      r.report={win:true};
      r.after();
      const gold=r.node.type==='elite'?B.config.elite:B.config.coin;
      list.push({id,pool:r.loot,gold});
      assert(r.reward(0));
      if (r.stage==='bonus') assert(r.leave());
    } else {
      if (r.stage==='shop') list.push({id,pool:r.shelf,gold:0});
      assert(r.leave());
    }
  }
  return list;
}
// Two roles. Retain the most gold at each ownership state. Each award can supply one item,
// each shop at most one ordinary purchase. Skipping an award pays the actual pass amount.
// This ignores all fighting costs, blood transactions, resale, re-rolls and other preferences.
function options(kit,items,recipe) {
  const mask=n=>(recipe[0].includes(n)?1:0)|(recipe[1].includes(n)?2:0);
  const initial=kits[kit].reduce((a,n)=>a|mask(n),0);
  let states=[-Infinity,-Infinity,-Infinity,-Infinity];
  states[initial]=0;
  let any=initial, ordinary=initial, possible=1<<initial, opportunity;
  for (const {id,pool,gold} of items) {
    const next=states.map(a=>a+gold+(gold?B.config.pass:0));
    let choices=possible;
    for (const [j,n] of pool.entries()) {
      const role=mask(n);
      if (!role) continue;
      any|=role;
      if (!gold&&j===4) continue;
      ordinary|=role;
      for (let i=0;i<4;i++) {
        if (possible & (1<<i)) choices |= 1<<(i|role);
        const after=states[i]+gold-(gold?0:B.cards[n].price);
        if (after>=0) next[i|role]=Math.max(next[i|role],after);
      }
    }
    possible=choices;
    states=next;
    if (states[3]>=0&&!opportunity) opportunity=id;
  }
  return [+ (any===3),+(ordinary===3),+(!!(possible&8)),+(states[3]>=0),+(!!opportunity&&opportunity[0]<'6')];
}

export function availability(kit,items) {
  const names=Object.keys(families);
  const codes=Object.fromEntries(names.map(name=>[name,options(kit,items,families[name])]));
  assert.deepEqual(names.filter(name=>codes[name][0]),complete([...kits[kit],...items.flatMap(v=>v.pool)]));
  for (const v of Object.values(codes)) assert(v.every((p,i)=>!i||p<=v[i-1]));
  return codes;
}
export function calculate(count) {
  const summary={};
  for (let j=0;j<count;j++) {
    const seed=seedAt('offer-check',j);
    for (const path of routes.keys()) {
      const items=offers(seed,path);
      for (const kit of ['bell','guard']) {
        const stats=availability(kit,items);
        for (const tag of ['all',noShop.includes(path)?'outside':'shop']) {
          const v=summary[kit+'-'+tag]??={total:0};
          v.total++;
          for (const [k,codes] of Object.entries(stats)) {
            v[k]??=codes.map(()=>0);
            codes.forEach((n,i)=>v[k][i]+=n);
          }
        }
      }
    }
  }
  return summary;
}

if (import.meta.main) console.log(JSON.stringify(calculate(1024)));
