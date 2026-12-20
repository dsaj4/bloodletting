// A2 预先定义的选择条件。reef2 的 64 个独立种子 × 35 路 × 两起手。
// 主指标为 300ms 首炮截水（同入场重放）提升至少 25 个百分点且下界 >0。
// 保护项 150ms 第三战 6A 单上炉通关下降至少 10 点，零强化/混合/只换装
// 相对 A1 回退至多 5/5/8 点，首奖停手减少，袖叉停手组合至少减半。
// 80 与 78 都达标时，80 需额外少至少 2 点停手，且只换装额外损失不超 2 点。
// 上述数值按百分点。两者都不通过则保留 A1。不用干预未来抽签。
import assert from 'node:assert/strict';
import {seedFor, battle, paths, estimate} from './battle-lab.mjs';
import {play, versions, opponent} from './act-one.mjs';
const [split='reef2',n='64']=process.argv.slice(2);
const seeds=Array.from({length:+n},(_,i)=>seedFor(split,i));
const overlap=new Set(['dev','pair','reef1'].flatMap(k=>Array.from({length:512},(_,i)=>seedFor(k,i))));
if(split==='reef2') assert(seeds.every(s=>s>10000&&!overlap.has(s))&&new Set(seeds).size===seeds.length);
const total=xs=>xs.reduce((s,v)=>s+v,0);
const scores={};
const windowSamples=[];
for(const version of ['trial','tide78','tide80']){
  const data={};
  const alt=versions[version];
  for(const plan of ['stop','zero','mix','gear']) {
    const stats={passed:0,byKit:[0,0],fork:[0,0],third:[0,0,0],normal:[0,0],hook:[0,0],boss:0};
    const per=[];
    for(const seed of seeds) {
      const old=stats.passed;
      for(const [route] of paths.entries()) for(const [i,kit] of ['bell','guard'].entries()) {
        const z=play({seed,route,kit,version,plan});
        stats.passed+=z.win;stats.byKit[i]+=z.win;
        if(z.fights[0].pick===25){stats.fork[0]++;stats.fork[1]+=z.win}
        const s=z.fights[1];
        if(s.type!=='elite'){stats.normal[0]++;stats.normal[1]+=s.f.win}
        const t=z.fights[2];
        if(t?.id==='6A') {
          const only=battle({...t.spec,items:t.spec.items.filter(p=>p.y===5)},opponent(t.id,alt),'base');
          stats.third[0]++;stats.third[1]+=only.win;stats.third[2]+=t.f.win;
        }
        if(z.at!=='8A')continue;
        stats.boss++;
        const f=z.fights.at(-1);
        if(!f.spec.items.some(p=>p.x&&p.n===46))continue;
        stats.hook[0]++;stats.hook[1]+=battle(f.spec,opponent('8A',alt),'slow').cut>0;
        if(plan==='zero'&&version==='trial')windowSamples.push([seed,f.spec]);
      }
      per.push((stats.passed-old)/70);
    }
    data[plan]=per;
    const base=scores.trial?.[plan]||per;
    console.log(JSON.stringify({version,plan,stats,diff:estimate(per.map((v,i)=>v-base[i]))}));
  }
  scores[version]=data;
}
const acc=[];
for(const seed of seeds) {
  const group=windowSamples.filter(([s])=>s===seed);
  if(!group.length)continue;
  let before=0,after=0;
  for(const [,spec] of group) {
    before+=battle(spec,opponent('8A',versions.trial),'slow').cut>0;
    after+=battle(spec,opponent('8A',{...versions.trial,capacity:1}),'slow').cut>0;
  }
  acc.push([before,after,(after-before)/group.length]);
}
console.log(JSON.stringify({seeds:acc.length,n:windowSamples.length,before:total(acc.map(a=>a[0])),
  after:total(acc.map(a=>a[1])),bySeed:estimate(acc.map(a=>a[2]))}));
