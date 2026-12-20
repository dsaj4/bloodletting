// 三幕复测前判据。bay1 前 48 种子 × 两预设 × 四组路线。
// 对比纸面回充，跨幕零强化提高至少 15 点且配对下界 > 0，每条路线两套均有胜例。
// 与只加回充相比，终战至少一半到达者见第二次预警，且这组存在两策略胜例。
// 混合和零强化均需有补血以外的休息选择。结果只在代理阵容中解释。
import assert from 'node:assert/strict';
import {voyage,routes,model,codes} from './voyage.mjs';
import {seedFor,stats,estimate,round,name,card,battle} from './battle-lab.mjs';

const [cmd='main',arg,option,kit,plan,hand,base,version='arc',spread='none']=process.argv.slice(2);
const count=(xs,p)=>xs.filter(p).length;
const actEnd=(z,i)=>z.log.find(s=>s.id===i+'-8');
function audit(z) {
  let prev=null;
  for(const s of z.log) {
    if(prev)assert.deepEqual(s.pre,prev);
    prev=s.post;
    const cash=s.f?.win&&s.type!=='boss'?(s.type==='elite'?5:3):0;
    assert.equal(s.pre.gold+cash+(s.skip||0)+(s.sell?.length||0)+Number(!!s.swap)-
      (s.price?.[0]||0)-(s.refine?.[1]||0),s.post.gold);
    let hp=s.f?s.f.left:s.pre.hp;
    hp+=(s.restore||0)-(s.price?.[1]||0);
    if(s.swap?.[0]==='heart')hp=Math.max(1,Math.min(s.post.max,Math.floor(hp*s.post.max/s.pre.max+1e-8)));
    if(s.rest==='治疗')hp=Math.min(s.pre.max,hp+Math.floor(.45*s.pre.max));
    if(s.rest==='扩心')hp+=4;
    assert(Math.abs(hp-s.post.hp)<1e-6);
    if(s.price)assert(hp>=1);
    if(s.f) {
      assert(!s.f.empty);
      assert.equal(s.spec.hp,s.pre.hp);
      assert.equal(s.spec.max,s.pre.max);
      assert(s.spec.items.filter(p=>!p.x).length<=3);
    }
    const ids=new Set(s.pre.inventory.map(p=>p[0]));
    if(s.took) {
      assert(!ids.has(s.took[0]));
      ids.add(s.took[0]);
      if(s.offer)assert(s.offer.includes(s.took[1]));
      assert(card(s.took[1]).pool);
    }
    for(const id of s.sell||[])assert(ids.delete(id));
    assert.deepEqual(ids,new Set(s.post.inventory.map(p=>p[0])));
    for(const [uid,n,x,y,r,plus] of s.post.inventory) {
      const old=s.pre.inventory.find(t=>t[0]===uid);
      assert.equal(old?.[1]??s.took[1],n);
      assert.equal((old?.[5]||0)+Number(s.refine?.[0]===uid),plus);
      assert(plus<=1);
    }
  }
  assert(z.win?z.log.length===24:z.log.at(-1).f.left===0);
  return z;
}
function comparison(a,b){
  assert.equal(a.length,b.length);
  const means=new Map();
  let plus=0,minus=0;
  a.forEach((z,i)=>{
    const q=b[i];
    assert(z.seed===q.seed&&z.kit===q.kit&&z.route===q.route);
    const d=+z.win-Number(q.win);
    means.set(z.seed,(means.get(z.seed)||0)+d/8);
    if(d>0)plus++;
    if(d<0)minus++;
  });
  return {plus,minus,delta:estimate([...means.values()])};
}
function group(split,len,opts) {
  const zs=[];
  for(let i=0;i<len;i++)for(const route in routes)for(const kit of ['bell','guard']){
    const seed=seedFor(split,i);
    const z=audit(voyage({seed,kit,route,...opts}));
    zs.push(z);
  }
  return zs;
}
function summarize(zs){
  const all=zs.flatMap(z=>z.log);
  const reached=zs.filter(z=>z.at==='3-8'),again=reached.filter(z=>z.log.at(-1).f.warns.length>=2);
  const summary={n:zs.length,cleared:[1,2,3].map(a=>count(zs,z=>actEnd(z,a)?.f.win)),
    routes:Object.keys(routes).map(k=>['bell','guard'].map(kit=>count(zs,z=>z.win&&z.route===k&&z.kit===kit))),
    final:[reached.length,again.length,count(again,z=>z.win)],
    rest:['治疗','扩心',undefined].map(q=>count(all,s=>s.type==='rest'&&s.rest===q)),
    swap:['heart','bottle'].map(q=>count(all,s=>s.swap?.[0]===q)),
    shop:[count(all,s=>s.type==='shop'),count(all,s=>s.type==='shop'&&s.price),
      count(all,s=>s.refine?.[1]),count(all,s=>s.refine?.[1]&&s.price)],
    late:count(reached,z=>z.log.at(-1).f.used.length>=4),
    hot:count(reached,z=>z.log.at(-1).f.groups.length>=3),
    death:Object.fromEntries(Object.entries(Object.groupBy(zs.filter(z=>!z.win),z=>z.at)).map(([k,v])=>[k,v.length]))};
  return summary;
}
function main() {
  const ss=arg??'bay1',n=+(option||48);
  const sets={};
  for(const [key,version,plan] of [['paper','paper','zero'],['half','half','zero'],['zero','arc','zero'],
    ['mix','arc','mix'],['freeze','arc','freeze']]){
    const a=group(ss,n,{version,plan});
    console.log(JSON.stringify({key,...summarize(a)}));
    sets[key]=a;
  }
  for(const k of ['paper','half','mix','freeze'])console.log('zero vs',k,JSON.stringify(comparison(sets.zero,sets[k])));
  for(const act of [1,2,3]){
    const rows=sets.zero.flatMap(z=>z.log.filter(s=>s.act===act));
    const curve={};
    for(const k of ['open','normal','elite','rush','boss']){
      const fs=rows.filter(s=>s.type===k);
      curve[k]=[fs.length,count(fs,s=>s.f.win),stats(fs.map(s=>s.loss)),
        stats(fs.map(s=>s.f.used.length)),stats(fs.map(s=>s.f.clicks))];
    }
    console.log(JSON.stringify({act,curve}));
  }
  // 相同进入种子的配对样本保留，诊断时用 trace 重新跑完整战斗。
  for(const test of ['zero','mix']) {
    const a=sets[test];
    const keys=[x=>x.win&&x.log.at(-1).f.warns.length>=2&&x.log.some(s=>s.swap?.[0]==='heart')&&x.log.some(s=>s.swap?.[0]==='bottle'),
      x=>!x.win&&x.at==='3-8',x=>x.win&&x.log.at(-1).f.groups.length>=3];
    for(const match of keys){
      const z=a.find(match);
      if(z)console.log(test,z.seed,z.route,z.kit,z.win,z.at,round(z.log.at(-1).post.hp));
    }
  }
}
// bay2 使用新种子。首幕代理调整须让第一幕精英出现败例，第二场普通至少 95% 通过，
// 且零强化与混合终局均不较 arc 下降超过 5 个百分点。三炉另看同一入场能否互救。
function trial(split,len){
  for(const plan of ['zero','mix']){
    const ref=group(split,len,{plan,version:'arc'});
    const vs=group(split,len,{plan,version:'channel'});
    const variants={ref,vs};
    for(const [label,opts] of Object.entries({keep:{base:'keep'},broad:{base:'broad'},
      wide:{base:'broad',spread:'wide'},three:{spread:'final'},slow:{spread:'final',hand:'slow'},
      delayed:{hand:'slow'},freeze:{plan:'freeze'}})) {
      if(plan==='mix'&&label==='freeze')continue;
      variants[label]=group(split,len,{version:'channel',plan,...opts});
    }
    for(const [label,zs] of Object.entries(variants)){
      const reach=zs.filter(z=>z.at==='3-8');
      const final=reach.map(z=>z.log.at(-1));
      const first=zs.flatMap(z=>z.log.filter(s=>s.act===1));
      const result={plan,label,...summarize(zs)};
      delete result.death;
      result.first=['normal','elite'].map(k=>[count(first,s=>s.type===k),count(first,s=>s.type===k&&s.f.win)]);
      result.use=[count(final,s=>new Set(s.f.fired.map(t=>t[1])).size>=3),
        stats(final.map(s=>s.f.clicks)),stats(final.map(s=>s.f.used.length)),stats(final.map(s=>s.pre.gold))];
      result.compare=comparison(zs,label==='wide'?variants.broad:label==='slow'?variants.delayed:label==='vs'?ref:vs);
      console.log(JSON.stringify(result));
    }
    for(const [i,z] of variants.three.entries()){
      const before=vs[i];
      if(z.at==='3-8')assert.deepEqual(z.log.at(-1).pre,before.log.at(-1).pre);
    }
    for(const target of [true,false]) {
      const i=vs.findIndex((z,i)=>z.win!==target&&variants.three[i].win===target);
      if(i>=0)console.log('换阵',plan,vs[i].seed,vs[i].route,vs[i].kit,round(vs[i].log.at(-1).post.hp),round(variants.three[i].log.at(-1).post.hp));
    }
  }
}
// channel 失守后，改用 passage 与 bay3 前 80 种子，判据不变。
function verifyVoyage(plan){
  const run=(opts={})=>group('bay3',80,{plan,version:'passage',...opts});
  const ref=run({version:'arc'}),zs=run();
  const stage=zs.flatMap(z=>z.log.filter(s=>s.act===1));
  const first=['normal','elite'].map(k=>[count(stage,s=>s.type===k),count(stage,s=>s.type===k&&s.f.win)]);
  console.log(JSON.stringify({plan,first,ref:summarize(ref),final:summarize(zs),diff:comparison(zs,ref)}));
  const final=zs.filter(z=>z.at==='3-8');
  for(const act of [1,2,3]){
    const rows=zs.flatMap(z=>z.log.filter(s=>s.act===act));
    const boss=rows.filter(s=>s.type==='boss');
    const byType=['open','normal','rush','elite','boss'].map(k=>{
      const fights=rows.filter(s=>s.type===k);
      return [fights.length,count(fights,s=>s.f.win),stats(fights.map(s=>s.loss))];
    });
    console.log(JSON.stringify({act,byType,coins:stats(boss.map(s=>s.pre.gold)),
      used:stats(boss.map(s=>s.f.used.length)),clicks:stats(boss.map(s=>s.f.clicks)),
      heart:count(rows,s=>s.swap?.[0]==='heart'),bottle:count(rows,s=>s.swap?.[0]==='bottle'),
      choices:count(rows,s=>s.offer),rest:count(rows,s=>s.type==='rest'&&!s.rest)}));
  }
  // 只追踪可核对的明牌。按本局同名器物，交易、入炉和首次有效动作分别计数。
  for(const n of [25,31,46,47]) {
    const totals=Array(7).fill(0);
    for(const z of final) {
      const steps=z.log.filter(s=>s.offer?.includes(n));
      const boss=z.log.at(-1);
      const ids=steps.filter(s=>s.took?.[1]===n).map(s=>s.took[0]);
      const equipped=boss.spec.items.filter(p=>ids.includes(p.uid)&&p.x);
      const can=steps.some(s=>s.type!=='shop'||s.pre.gold>=(card(n).pool==='D'?9:5)||
        (s.pre.gold>=6&&s.pre.hp>=6));
      const fired=equipped.some(p=>boss.f.used.includes(p.uid));
      [steps.length>0,can,steps.some(s=>s.took?.[1]===n),equipped.length>0,fired,
        fired&&boss.f.cut>0,fired&&z.win].forEach((v,i)=>totals[i]+=v);
    }
    console.log(n,final.length,totals.join('/'));
  }
  for(const opts of [{spread:'final'},{hand:'slow'},{base:'keep'},...(plan==='zero'?[{plan:'freeze'}]:[])]){
    const alt=run(opts);
    const use3=alt.filter(z=>z.at==='3-8'&&new Set(z.log.at(-1).f.fired.map(e=>e[1])).size>=3);
    console.log(JSON.stringify({opts,stats:summarize(alt),diff:comparison(alt,zs),three:[use3.length,count(use3,z=>z.win)]}));
    if(opts.spread){
      for(const [i,z] of alt.entries()) if(z.at==='3-8')assert.deepEqual(z.log.at(-1).pre,zs[i].log.at(-1).pre);
      for(const target of [true,false]){
        const i=zs.findIndex((z,i)=>z.win!==target&&alt[i].win===target);
        if(i>=0)console.log('换阵',plan,zs[i].seed,zs[i].route,zs[i].kit,round(zs[i].log.at(-1).post.hp),round(alt[i].log.at(-1).post.hp));
      }
    }
  }
}
if(cmd==='verify')verifyVoyage(arg??'zero');
// 同一条路径与预设内，独立种子累计过关覆盖。两条完整策略互不接续。
// 逐幕关底只用沿途明牌及其 UID，拆件固定入场和其他坐标，不用于盲选。
if(cmd==='coverage'){
  const zero=group('bay3',80,{version:'passage',plan:'zero',detail:true});
  const mix=group('bay3',80,{version:'passage',plan:'mix'});
  for(const act of [1,2,3]){
    const cleared=(z,a)=>a===0||!!actEnd(z,a)?.f.win;
    const covered=(z,i,a)=>cleared(z,a)||cleared(mix[i],a);
    const routeStats={};
    for(const r in routes)routeStats[r]=['bell','guard'].map(k=>{
      const indices=zero.flatMap((z,i)=>z.kit===k&&z.route===r?[i]:[]);
      return [act-1,act].map(a=>count(indices,i=>covered(zero[i],i,a)));
    });
    const bosses=zero.filter(z=>actEnd(z,act));
    console.log(JSON.stringify({act,routeStats,reached:bosses.length}));
    for(const n of [25,31,46,47]){
      const rows=bosses.map(z=>{
        const s=actEnd(z,act),steps=z.log.slice(0,z.log.indexOf(s)).filter(t=>t.offer?.includes(n));
        const affordable=steps.some(t=>t.type!=='shop'||t.pre.gold>=(card(n).pool==='D'?9:5)||
          (t.pre.gold>=6&&t.pre.hp>=6));
        const got=steps.filter(t=>t.took?.[1]===n);
        const on=s.spec.items.filter(p=>p.x&&got.some(t=>t.took[0]===p.uid));
        const gs=s.f.groups.filter(g=>on.some(p=>g.slice(1).includes(p.uid))).map(g=>g[0]);
        const ready=s.f.ready.find(e=>gs.includes(e[1]));
        const fires=s.f.events.filter(e=>!e.side&&e.type==='fire'&&gs.includes(e.uid));
        const proc=n===46?fires.some(e=>e.board)&&s.f.cut>0:
          fires.some(e=>n===47?e.wet:n===31?e.damage>0:e.shield>0||e.damage>0);
        // 若有重复件，仅卸下首件（按领取顺序），保留其余件与它们的位置。
        const alt=on.length?battle({...s.spec,items:s.spec.items.filter(p=>p.uid!==on[0].uid)},s.opponent,'base'):s.f;
        const flip=s.f.win!==alt.win;
        return {at:steps[0]?.id,took:got[0]?.id,t:ready?.[0],delta:flip?[z.seed,z.route,z.kit,on[0].uid,round(s.f.left),round(alt.left)]:null,
          flags:[steps.length,affordable,got.length,on.length,ready,fires.length,proc,s.f.win&&!alt.win,!s.f.win&&alt.win]};
      });
      const earliest=k=>rows.map(x=>x[k]).filter(Boolean).sort()[0];
      const examples=[4,5].map(i=>rows.find(x=>x.delta&&x.delta[i])?.delta);
      console.log(JSON.stringify({act,n,first:[earliest('at'),earliest('took')],ready:stats(rows.flatMap(x=>x.t?[x.t]:[])),
        totals:rows[0].flags.map((_,i)=>count(rows,x=>x.flags[i])),examples}));
    }
  }
}
// 同店精修和购买接近无冲突时才考虑调价。每店双取至少少 10 个百分点，
// 对比 4 钱纯数值版混合通关少不超过 5 点。附加词条需在 20 个独立种子中
// 有实战暴露并有正向配对证据，不足则保留单一 4 钱价与创击 +1。
// bay5 只有 8 钱的点估计同时过线。bay6 换 128 个新种子复查这两条，
// 若 8 钱与 4 钱的通关差区间仍跨 −5 点，保守保留原价。bay7 单独扩大机制暴露。
if(['price','confirm','mechanic'].includes(cmd)){
  const [sample,size,options]={
    price:['bay5',48,[[4,false],[6,false],[8,false],[4,true]]],
    confirm:['bay6',128,[[4,false],[8,false]]],
    mechanic:['bay7',256,[[4,false],[4,true]]]
  }[cmd];
  const runs=(price,clamp=false)=>group(sample,size,{version:{...model.passage,price,clamp},plan:'mix'});
  const ref=runs(4);
  for(const [price,clamp] of options){
    const a=price===4&&!clamp?ref:runs(price,clamp);
    const ids=z=>z.log.flatMap(s=>s.f?s.spec.items.filter(p=>p.n===35&&p.hit&&s.f.used.includes(p.uid)):[]);
    const exposed=a.filter(z=>ids(z).length);
    const both=a.flatMap((z,i)=>z.win&&ref[i].win?[z.log.at(-1).post.hp-ref[i].log.at(-1).post.hp]:[]);
    const flips=Object.create(null);
    for(const [i,z] of a.entries())if(z.win!==ref[i].win)flips[z.seed]=(flips[z.seed]||0)+(z.win?1:-1);
    console.log(JSON.stringify({price,clamp,exposed:exposed.length,seeds:new Set(exposed.map(z=>z.seed)).size,
      ...(clamp?{flips}:{}),
      diff:comparison(a,ref),actual:summarize(a),higher:count(both,v=>v>1e-6),lower:count(both,v=>v< -1e-6)}));
  }
}
if(cmd==='paired'){
  const a=group('bay3',80,{plan:'zero',version:'passage'});
  const b=group('bay3',80,{plan:'mix',version:'passage'});
  console.log('混合减零强化',comparison(b,a));
  const both=a.flatMap((z,i)=>z.win&&b[i].win?[b[i].log.at(-1).post.hp-z.log.at(-1).post.hp]:[]);
  console.log('同胜次数、余血差',both.length,stats(both));
}
if(cmd==='trial')trial(arg??'bay2',+(option||48));
if(cmd==='explore')for(const [normal,elite] of [[0,0],[4,4],[6,6],[6,8],[6,10],[8,12]]){
  const zs=group('voy-dev',16,{version:{...model.arc,normal,elite},plan:'zero'});
  const first=zs.flatMap(z=>z.log.filter(s=>s.act===1));
  console.log(normal,elite,count(first,s=>s.type==='normal'&&s.f.win),count(first,s=>s.type==='elite'&&s.f.win),summarize(zs).cleared);
}
if(cmd==='main')main();
if(cmd==='dev')for(const heal of [.3,.4,.45,.50,.55])for(const plan of ['zero','mix']){
  console.log(heal,plan,JSON.stringify(summarize(group('voy-dev',16,{version:{heal},plan}))));
}
if(cmd==='boss')for(const bonus of [8,16,24,32,40])for(const plan of ['zero','mix']){
  console.log(bonus,plan,JSON.stringify(summarize(group('voy-dev',16,{version:{heal:.5,end:[6,0,bonus]},plan}))));
}
if(cmd==='stress')for(const o of [{hand:'slow'},{hand:'miss'},{base:'keep'},{base:'force'}])for(const plan of ['zero','mix']){
  console.log(JSON.stringify([o,plan,summarize(group(arg??'bay1',+(option||16),{version:'arc',plan,...o}))]));
}
if(cmd==='all') {
  let runs=0;
  for(const a of codes)for(const b of codes)for(const c of codes)for(const kit of ['bell','guard'])for(const plan of ['zero','mix']){
    audit(voyage({seed:24,route:[a,b,c],kit,plan,version:arg??'arc'}));runs++;
  }
  console.log('路线收支验证',runs);
}
if(['trace','table'].includes(cmd)){
  const z=audit(voyage({seed:+arg,route:option,kit,plan,hand,base,version,spread,detail:true}));
  if(cmd==='trace')console.log(JSON.stringify(z,null,2));
  else for(const s of z.log)console.log(s.id,s.type,round(s.pre.hp),s.f?round(s.f.left):'-',round(s.post.hp),s.post.max,s.post.gold,
    s.took?.[2]??'-',s.rest||s.up||s.swap?.slice(0,3).join('/')||s.refine?.join('/')||'-',s.sell?.join('/')||'-',
    s.f?s.spec.items.filter(p=>p.x).map(p=>name(p.n)).join('/'):'-',s.f?.warns.map(w=>w[1]).join('/')||'-',s.f?.clicks||0);
}
