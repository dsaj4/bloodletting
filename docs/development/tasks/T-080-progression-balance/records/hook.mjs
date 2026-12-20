// 只改终战的摆位和可见信号点法。预先取 bay4 64 个新种子。
// 若成功截水能转为更多胜场且配对下界 >0，再考虑推荐为常用点法。
import assert from 'node:assert/strict';
import {B,battle,seedFor,estimate,stats,round} from './battle-lab.mjs';
import {routes,voyage} from './voyage.mjs';
import {opponent} from './act-one.mjs';
const [split='bay4',len='64']=process.argv.slice(2);
const count=(xs,p)=>xs.filter(p).length;
for(const plan of ['zero','mix']) {
  const all=[],ready=[];
  for(let i=0;i<+len;i++)for(const route in routes)for(const kit of ['bell','guard']) {
    const seed=seedFor(split,i);
    const z=voyage({seed,route,plan,kit,version:'passage'});
    if(z.at!=='3-8')continue;
    const s=z.log.at(-1),spec=structuredClone(s.spec);
    const hook=spec.items.find(p=>p.x&&p.n===46);
    if(!hook) continue;
    const box=B.bottles[spec.bottle];
    const group=s.f.groups.find(g=>g.slice(1).includes(hook.uid));
    ready.push(s.f.ready.find(r=>r[1]===group[0])?.[0]??Infinity);
    if(spec.heart===1)continue;
    Object.assign(hook,{x:(box.w-1)/2,y:box.h-1,r:0});
    if(!B.fits(hook,spec.items,box))continue;
    const g=B.build(spec).byId[hook.uid];
    if(g.parts.length!==1)continue;
    const e=opponent('8A',{capacity:1,cannon:3,boss:54});
    assert.equal(e.hp,s.e[1]);
    for(const [a,b,c] of [['base','prime','primeReact'],['slow','primeSlow','primeReactSlow']]) {
      const old=battle(s.spec,e,a),fixed=battle(spec,e,a),held=battle(spec,e,b),react=battle(spec,e,c);
      if(a==='base'){assert.equal(old.left,s.f.left);assert.equal(old.t,s.f.t)}
      all.push({seed,route,kit,a,old,fixed,held,react,full:held.ready.find(r=>r[1]===g.id)?.[0]});
    }
  }
  for(const hand of ['base','slow']) {
    const xs=all.filter(t=>t.a===hand);
    const diff=Object.values(Object.groupBy(xs,t=>t.seed)).map(ys=>
      (count(ys,t=>t.held.win)-count(ys,t=>t.old.win))/ys.length);
    const cases=[true,false].map(v=>xs.find(t=>t.held.win===v&&t.old.win!==v))
      .map(t=>t&&[t.seed,t.route,t.kit,round(t.old.left),round(t.held.left),t.held.cut,t.full]);
    const scores=['old','fixed','held','react'].map(k=>[count(xs,t=>t[k].win),count(xs,t=>t[k].cut),stats(xs.map(t=>t[k].clicks))]);
    const delayed=Object.values(Object.groupBy(xs,t=>t.seed)).map(ys=>
      (count(ys,t=>t.react.win)-count(ys,t=>t.old.win))/ys.length);
    console.log(JSON.stringify({plan,hand,eligible:ready.length,first:stats(ready),n:xs.length,bySeed:diff.length,
      scores,delta:estimate(diff),delayed:estimate(delayed),cases}));
  }
}
