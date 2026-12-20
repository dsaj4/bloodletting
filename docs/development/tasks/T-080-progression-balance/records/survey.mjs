import assert from 'node:assert/strict';
import { B,paths,seedFor,stats,estimate } from './battle-lab.mjs';
import { play, versions, regression } from './act-one.mjs';

const [cmd='main',split='reef1',ver='trial',n]=process.argv.slice(2);
const keys=[0,4,13,16,18,24,25,32], kits=['bell','guard'];
const seeds=(batch,len)=>Array.from({length:len},(_,i)=>seedFor(batch,i));
const sum=a=>a.reduce((s,x)=>s+Number(x),0);
const tally=(xs,p)=>sum(xs.map(p));
const win=xs=>tally(xs,x=>x.win);
const pair=(a,b)=>{
  const samples=new Map(),both=[];
  let plus=0,minus=0;
  a.forEach((x,i)=>{
    const y=b[i];
    assert(x.seed===y.seed&&x.kit===y.kit&&x.route===y.route&&x.hand===y.hand);
    const d=+x.win-Number(y.win);
    if(!samples.has(x.seed))samples.set(x.seed,[]);
    samples.get(x.seed).push(d);
    if(x.win&&y.win) both.push(x.fights.at(-1).f.left-y.fights.at(-1).f.left);
    if(d>0) plus++;
    if(d<0) minus++;
  });
  const ys=[...samples.values()].map(v=>sum(v)/v.length);
  return {n:a.length,plus,minus,both:both.length,delta:estimate(ys),left:stats(both),ys};
};
function group(opts,routeIds,ss,ks=kits) {
  const out=[];
  for(const seed of ss)for(const route of routeIds)for(const kit of ks) {
    const z=play({...opts,seed,route,kit});
    // 保留分母、失败和逐战数值。详细事件由 trace 重算。
    for(const f of z.fights) {
      assert(!f.f.empty);
      const {fired,hits,ready,warns,groups,...summary}=f.f;
      f.f=summary;
    }
    out.push(z);
  }
  return out;
}
function counts(xs) {
  const normal=xs.filter(x=>x.fights[1].type!=='elite');
  return [xs.length,win(xs),tally(xs,x=>x.at==='8A'),normal.length,tally(normal,x=>x.fights[1].f.win),
    ...kits.map(k=>win(xs.filter(x=>x.kit===k)))];
}
function paired(a,b) {const {ys,...record}=pair(a,b);return record}
function curve(xs) {
  const result={};
  for(const id of Object.keys(B.nodes)) {
    const rows=xs.flatMap(x=>x.fights.filter(s=>s.id===id));
    if(!rows.length)continue;
    result[id]=[rows.length,tally(rows,s=>s.f.win),stats(rows.map(s=>s.hp)),stats(rows.map(s=>s.loss)),
      stats(rows.map(s=>s.after-s.hp)),stats(rows.map(s=>s.f.t)),stats(rows.map(s=>s.f.used.length))];
  }
  return result;
}
function main() {
  const ss=seeds(split,+(n||64)), maps=paths.map((_,i)=>i);
  assert(new Set(ss).size===ss.length&&ss.every(s=>s>10000&&!seeds('dev',32).includes(s)));
  let prior;
  for(const version of ['control','harbor',ver]){
    const data={}, full={};
    for(const plan of ['stop','zero','mix','gear']){
      const xs=group({version,plan},maps,ss);
      data[plan]=counts(xs);
      full[plan]=xs;
    }
    const gap=pair(full.zero,full.stop);
    if(!prior)prior={gap,sets:full};
    const delta=gap.ys.map((v,i)=>v-prior.gap.ys[i]);
    const changes=Object.fromEntries(Object.keys(full).map(k=>[k,paired(full[k],prior.sets[k])]));
    console.log(JSON.stringify({version,data,gap:paired(full.zero,full.stop),lift:estimate(delta),changes}));
    if(version===ver) {
      console.log(JSON.stringify({curve:curve(full.zero),routes:maps.map(route=>[route,...Object.values(full).map(xs=>win(xs.filter(x=>x.route===route)))])}));
      console.log(JSON.stringify({vsMix:paired(full.mix,full.zero),gearGap:paired(full.gear,full.stop)}));
    }
  }
}
function stress() {
  for(const hand of ['fast','slow','miss','hold']) {
    const xs=['stop','zero','mix'].map(plan=>group({version:ver,plan,hand},keys,seeds(split,+(n||16))));
    console.log(JSON.stringify({hand,counts:xs.map(counts),gap:paired(xs[1],xs[0])}));
  }
}
function explore(){
  for(const v of [{},{opening:-10},{opening:-10,boss:10},{opening:-10,boss:14},{opening:-10,boss:18},
    {opening:-10,boss:8,claw:1},{opening:-10,boss:9,cannon:3},{opening:-10,cannon:8}]){
    console.log(JSON.stringify([v,...['stop','zero','mix','gear'].map(plan=>
      win(group({version:{...v,width:4},plan},keys,seeds('dev',32))))]));
  }
}
function cases() {
  const ss=seeds(split,+(n||64));
  for(const plan of ['none','dry','focus','misfit','turn','chase','stop','zero','mix','gear']){
    const a=group({plan,version:ver},keys,ss);
    const routes=keys.map(k=>{
      const z=a.filter(r=>r.route===k), elite=z.filter(x=>x.fights.some(f=>f.type==='elite'));
      return [k,win(z),tally(z,x=>x.fights[1].f.win),elite.length,tally(elite,x=>x.fights.find(f=>f.type==='elite').f.win)];
    });
    console.log(JSON.stringify({plan,summary:counts(a),routes}));
  }
  for(const plan of ['stop','zero','mix']) console.log(plan,counts(group({plan,version:ver},keys,ss,['old'])));
}
if(cmd==='main')main();
if(cmd==='stress')stress();
if(cmd==='cases')cases();
if(cmd==='dev')explore();
if(cmd==='trace'){
  const [seed,route,kit,plan,hand,version,drop]=process.argv.slice(3);
  const z=play({seed:+seed,route:+route,kit,plan,hand,version,detail:true,drop:+drop});
  console.log(JSON.stringify(z,null,2));
}
if(cmd==='regress')for(const k of ['old','bell'])for(const cfg of [{},versions[ver]])
  for(const mode of ['stop','hook'])console.log(k,cfg,mode,regression(k,cfg,25,mode));
