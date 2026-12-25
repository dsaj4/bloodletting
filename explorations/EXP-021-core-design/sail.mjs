import assert from 'node:assert/strict';
import { B, routes, place, position, fmt } from './r1.mjs';

// Heuristics use the current offer, inventory and map only. They never query battle results.
// Two small lookup tables express preferences over known r1 items, not balance estimates.
const basics = new Map([
  [5,10],[9,6],[12,3],[17,4],[18,5],[19,4],[20,3],[21,8],[22,3],[23,2],[24,6],
  [25,9],[26,4],[27,3],[28,4],[29,5],[30,6],[31,9],[32,7],[33,5],[34,6],[35,6],
  [36,2],[37,6],[38,2],[39,7],[40,4],[41,3],[42,2],[43,3],[44,5],[45,3],[46,6],
  [47,4],[48,5],[49,3],[50,4],[51,6],[52,7],[53,3],[54,8],[55,4],[56,8],[57,5],
  [58,6],[59,2],[60,2],[61,3],[62,7],[63,2],[64,2],[65,2],[66,2],[67,2],[68,2],
  [69,2],[70,3],[71,3],[72,6],[73,1],
]);

export function score(n, items, school) {
  const has = (...ids) => items.some(p => ids.includes(p.n));
  let value = basics.get(n);
  assert(value != null, 'No preference for '+n);
  if (has(42,43) && n === 44 || has(44) && [42,43].includes(n)) value += 5;
  if (has(37,39,58) && [27,40,41,52].includes(n)) value += 4;
  if (has(27,40,41,52) && [37,39,58].includes(n)) value += 3;
  if (has(18,25,26,30,32,46) && [49,50,51,52].includes(n)) value += 1;
  if (school === 'bell' && [27,37,39,40,41,52,58,64,65].includes(n)) value += 5;
  if (school === 'guard' && (B.cards[n].shield || B.cards[n].mend)) value += 3;
  if (school === 'hand' && [18,19,21,22,23,24,25,59,60,61,71].includes(n)) value += 3;
  return value;
}

function sorted(items, school) {
  return [...items].sort((a,b) => score(b.n,items,school)-score(a.n,items,school) || a.uid-b.uid);
}

export const fixed = {
  original: [[1,3,5],[2,2,3],[3,4,3]],
  slide: [[1,3,5],[2,2,3],[3,3,1]],
  bare: [[3,3,1]],
  dry: [[3,3,1],[1,1,5],[2,5,5]],
  high: [[3,3,5]],
  fused: [[3,3,5],[1,3,4],[2,2,2]],
  split: [[3,3,5],[1,1,1],[2,5,1]],
  wet: [[1,3,5],[3,1,1],[2,5,1]],
};

// Fit at a designated visible slot, respecting actual size and rotation constraints.
// The lower two vessels are independent of the upper furnace unless the plan says otherwise.
export function layout(hero, school='split') {
  const items = hero.items;
  assert.equal(hero.bottle,0);
  assert.equal(hero.heart,0);
  const box = B.bottles[0], equipped = [];
  const add = (p,x,y,r=0) => {
    if (!p || equipped.some(a => p.uid === a.uid)) return false;
    let a = p;
    for (let i=0; i<4 && a.r!==r; i++) a = B.turn(a);
    a = {...a,x,y};
    if (a.r!==r || !B.fits(a,equipped,box)) return false;
    equipped.push(a);
    return true;
  };
  const list = sorted(items, school);
  const free = p => !equipped.some(a => a.uid===p.uid);
  const active = list.filter(p => !B.cards[p.n].relic);
  const lamp=items.find(p=>p.uid===1), tooth=items.find(p=>p.uid===2);
  const hammer=items.find(p=>p.uid===3);
  // Coordinates run from bottom left. Never rotate locked pieces to make them fit.
  const small = p => {
    const [w,h]=B.dimensions(p);
    return w===1 && h===1;
  };
  function ground(left, pool) {
    for (const p of pool.filter(free)) {
      for (let r=0;r<2;r++){
        const [w,h]=B.dimensions({...p,r});
        if (w>2 || h>1) continue;
        if (add(p,left?1:6-w,1,r)) return true;
      }
    }
    return false;
  }
  if (['feed','brace','chime','spare','clear'].includes(school)) {
    // Feed a quick vessel directly. Collect the next discharges at opposite ends of the floor.
    const ranks = school==='chime' ? [37,58,25,24,51,50,35,57,46,26,28,18] :
      school==='brace' ? [46,26,50,28,25,24,51,35,37,57,18] :
      [25,24,46,50,26,37,51,35,57,28,58,18];
    const front=ranks.map(n=>active.find(p=>p.n===n)).find(Boolean);
    const [w,h]=B.dimensions(front);
    assert(add(front,3,6-h,front.r));
    assert(add(hammer,1,1));
    const order=[31,56,21,32,54,25,24,52,51,37,34,35,58,57,47,49,48,19];
    const support=order.flatMap(n=>active.filter(p=>free(p)&&p.n===n));
    if (school==='spare') ground(false,[tooth]);
    else if (!ground(false,support)) ground(false,active);
    // This side slot is not fed until the front vessel is full.
    if (!['spare','clear'].includes(school) && w===1 && h===1) {
      const side=active.find(p=>free(p)&&small(p)&&p.uid>3);
      if (side) add(side,2,3);
    }
  } else if (school==='hand') {
    assert(add(lamp,3,5) && add(tooth,2,3) && add(hammer,3,1));
    for (const p of active.filter(free)) {
      if (small(p) && add(p,4,3)) break;
    }
    // A second piece can share the bottom group if it has a joint effect.
    const addOn = active.find(p => free(p) && small(p) && [25,34,35,44,51].includes(p.n));
    if (addOn) add(addOn,2,1);
  } else if (school==='collect') {
    for (const [id,x,y] of fixed.original) add(items.find(p=>p.uid===id),x,y);
    for (const p of items.filter(free)) {
      let placed=false;
      for (let y=1; y<=5 && !placed; y++)
        for (let x=1; x<=5 && !placed; x++) placed=add(p,x,y);
    }
  } else {
    assert(add(hammer,3,5));
    // A pump and a hook must be on the same furnace to share the draining effect.
    const hook=active.find(p=>p.n===44), pump=active.find(p=>p.n===42);
    if (hook && pump && school!=='guard') {
      assert(add(hook,1,1) && add(pump,2,1));
    } else {
      const support = active.filter(p=>B.cards[p.n].shield || B.cards[p.n].mend);
      const pool = school==='bell' ? active.filter(p=>[37,39,58].includes(p.n)) : support;
      if (!ground(true,pool)) ground(true,active);
    }
    if (!ground(false,active.filter(p=>B.cards[p.n].hit && p.n!==19))) ground(false,active);
    // Any new single square may replace a starter as a separate side channel.
    const next = active.filter(p => free(p) && small(p) && p.uid>3);
    if (next.length) add(next[0],2,3);
    if (next.length>1) add(next[1],5,3);
  }
  for (const p of list.filter(p => B.cards[p.n].relic && free(p))) {
    const coords = p.n===17 || [64,66,67,68,69,70].includes(p.n) ?
      [[3,1],[2,1],[4,1],[1,2]] : [[1,5],[5,5],[3,3],[4,4]];
    coords.some(([x,y]) => add(p,x,y));
  }
  return position({items:equipped});
}

export function pack(run, policy) {
  const school=policy.school;
  const plan=policy.fixed ? fixed[policy.fixed] : layout(run.hero,school);
  const spare=sorted(run.hero.items.filter(p=>!plan.some(([id])=>p.uid===id)),school);
  const recycle=spare.slice(B.config.stock).map(p=>p.uid);
  place(run,plan,recycle);
}

export function options(run, cap=1) {
  return run.hero.items.flatMap(p=>{
    if (!p.x || (p.hit||0)+(p.shield||0)>=cap) return [];
    // Journey.treatment uses Bloodlines.card, which prefers shield when both exist.
    const visible = run.stage==='rest' ? [B.cards[p.n].shield?'shield':'hit'] : ['hit','shield'];
    return Object.entries(run.options(p)).filter(([k])=>visible.includes(k))
      .map(([key,cost])=>({uid:p.uid,n:p.n,key,cost}));
  });
}

export function smith(run, option) {
  assert(option);
  assert(run.refine(option.uid,option.key));
}

export function grow(run, option) {
  if (option==='heal') assert(run.rest());
  else if (option==='grow') assert(run.improve(0));
  else smith(run,option);
}

export function defaultRest(run, policy) {
  const missing = run.hero.max-run.hero.hp;
  if (policy.mode==='mixed' && missing < 8) {
    const opt=options(run).find(o=>o.uid===3) || options(run)[0];
    if (opt) return opt;
  }
  return +run.hero.hp.toFixed(2)<run.hero.max ? 'heal' : 'grow';
}

export function purchase(run,policy) {
  const order = run.shelf.map((n,i)=>({i,n,value:score(n,run.hero.items,policy.school)}))
    .filter(w => w.i!==4 && run.can(B.cards[w.n].price))
    .sort((a,b)=>b.value-a.value || a.i-b.i);
  const buy=order.find(o=>o.value>=5);
  if (buy) assert(run.buy(buy.i));
  let upgrade;
  if (policy.mode==='mixed') {
    const choices=options(run).filter(o=>run.can(o.cost));
    upgrade=choices.find(o=>o.uid===3) || choices[0];
    if (upgrade) smith(run,upgrade);
  }
  assert(run.leave());
  return {bought:buy?.n ?? null, upgrade};
}

function take(run,policy,count) {
  const stop=policy.mode==='none' || policy.mode==='first' && count>1;
  const pick=stop ? 0 : policy.school==='collect' ? run.loot[0] :
    [...run.loot].sort((a,b)=>score(b,run.hero.items,policy.school)-score(a,run.hero.items,policy.school))[0];
  assert(run.reward(pick));
  if (run.stage==='bonus') {
    if (stop || policy.skipBonus) assert(run.leave());
    else assert(run.improve(0));
  }
  return pick;
}

// All elective choices are made by the declared policy or a supplied pre-combat branch.
// Read selections from the current run. No future draw, damage roll or route optimization.
export function sail(play, seed, index, policy={}, overrides={}) {
  const run=new B.Run(seed), rows=[], visits=[];
  const growOn=policy.mode==='zero' || policy.mode==='mixed';
  let count=0;
  for (const id of routes[index]) {
    if (run.stage!=='map') throw Error('Not on map before '+id);
    pack(run,policy);
    if (overrides.before?.(run,id)===false) return {run,rows,visits};
    assert(run.enter(id));
    const visit={id,hp:fmt(run.hero.hp),max:run.hero.max,gold:run.gold};
    visits.push(visit);
    if (run.stage==='prep') {
      count++;
      const spec=overrides.trace ? structuredClone(run.hero) : null;
      const control=overrides.control?.(run,id) ?? policy.control;
      const result=play(run,control,overrides.alter);
      const row={id,count,...visit,...result,entry:visit.hp,post:fmt(run.hero.hp),spec};
      rows.push(row);
      if (run.stage==='end') break;
      if (overrides.trace) row.offer=[...run.loot];
      row.picked=take(run,policy,count);
    } else if (run.stage==='shop' && growOn) {
      if (overrides.trace) visit.offer=[...run.shelf];
      Object.assign(visit,purchase(run,policy));
    } else if (run.stage==='rest') {
      visit.choice=overrides.rest?.(run,id) ?? defaultRest(run,policy);
      grow(run,visit.choice);
    } else if (run.stage==='temple') {
      assert(run.improve(0));
    } else {
      assert(run.leave());
    }
  }
  return {run,rows,visits,win:rows.at(-1)?.id==='8A' && rows.at(-1).win};
}

export function cases(seeds, policies, {play=makeRunner(), paths=routes.map((_,i)=>i), overrides={}}={}) {
  return seeds.flatMap(seed=>paths.map(index=>({
    seed,index, results:Object.fromEntries(Object.entries(policies).map(([name,policy])=>{
      const {win,rows,visits}=sail(play,seed,index,policy,overrides);
      return [name,{win,rows,visits}];
    }))
  })));
}
