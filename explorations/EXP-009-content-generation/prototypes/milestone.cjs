'use strict';
// T-056. Forecasts travel only from the visible projections into a policy.
// The future list, seed, clock and complete run live on the evaluation side.
const J=require('./carry-choice.cjs');
const {assert,ids,source,settings,start,probe,pairs,round,count,dist,sum}=J;
const {createHash}=require('node:crypto');
const first=ids(961,1216),again=ids(1217,1472);
const kinds=['bank','fang','cover','early','detour'];
const sig=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function screen(s,rate=.55){
  const w=start(s,{rate,change:'wide'}).initial,d=start(s,{rate,change:'dual'}).initial;
  assert.equal(w.hit,d.hit);assert.equal(d.gold,w.gold);
  assert.equal(d.hp,Math.max(1,Math.floor(Math.min(s.left+s.hero.max*rate,s.hero.max)*d.max/w.max+1e-8)));
  return Object.freeze({blood:w.hp,capacity:w.max,wideMark:w.extra,dual:d.hp,limit:d.max,
    coins:s.gold,hit:d.hit,cup:s.hero.items.some(p=>p.n===8)});
}
function choose(v){
  const kit=v.cup?'fang':'shield';
  const hasTime=v.dual>=48,hasPower=v.hit>=2;
  return Object.freeze({kit,wide:'W',dual:'D',blood:hasTime?'D':'W',item:v.cup?'D':'W',
    rule:hasTime||v.cup||hasPower?'D':'W'});
}
// This functions as a literal two-envelope comparison. Only this step
// receives either of the two optional advance warnings.
function signal(choice,firstIsDam,includesDam){
  return {near:firstIsDam?choice.rule:'D',danger:includesDam?choice.rule:'D'};
}
function sheets(arr,rate=.55,scope='all'){
  const slips=[];
  for(const i of arr){
    const keep=source(i,'fang');
    const add=k=>{
      const s=source(i,k),v=screen(s,rate),plan=choose(v);
      if(k==='fang'){
        const a=source(i,'bank');
        assert.equal(a.left,s.left);assert.equal(a.gold,s.gold+5);
        assert.deepEqual(a.last.events,s.last.events);
      }
      slips.push(Object.freeze({i,k,v,plan,match:Boolean(keep)}));
    };
    if(scope==='bank'||scope==='all'||keep)add('bank');
    if(keep&&scope!=='bank')for(const k of (scope==='duo'?['fang']:kinds.slice(1)))add(k);
  }
  return Object.freeze(slips);
}
function seal(slips){
  return {n:slips.length,digest:sig(slips),groups:count(slips.map(x=>x.k)),
    fixed:count(slips.map(x=>x.k+'-'+x.plan.rule))};
}
function play(s,p,change,o){
  const r=probe(s,p,{change,...o});
  const win=r.report.win;
  return {ok:win,stop:win?0:r.probes.length,time:sum(r.battles.map(x=>x.t)),hp:r.hero.hp,
    first:r.probes[0].left,cap:r.hero.max,taps:sum(r.battles.map(x=>x.inputs.length))};
}
const rank=(w,d,metric='time')=>{
  if(!w.ok||!d.ok)return w.ok?'W':d.ok?'D':'-';
  const diff=metric==='time'?w.time-d.time:d.hp-w.hp;
  return Math.abs(diff)<1e-7?'=':diff>0?'D':'W';
};
function reveal(slip,p,opts={}){
  const {i,k,v,plan}=slip;
  const s=source(i,k);
  const rules={kit:plan.kit,policy:'wait',...opts};
  const picks={...plan,...signal(plan,p[0]==='elite',p.includes('elite'))};
  const W=play(s,p,'wide',rules),D=play(s,p,'dual',rules);
  return {...slip,p:p.join('+'),risk:p.indexOf('elite')+1,picks,W,D,best:rank(W,D),healthy:rank(W,D,'hp')};
}
function simulate(slips,opts={},lines=pairs){
  return slips.flatMap(slip=>lines.map(p=>reveal(slip,p,opts)));
}
const methods=['wide','dual','blood','item','rule','near','danger'];
const chosen=(r,m)=>r[typeof m==='function'?m(r):r.picks[m]];
function score(a,m){
  const passed=[],slow=[],avoidable=[],lost=[],blood=[];
  for(const r of a){
    const v=chosen(r,m);
    if(!v.ok){
      lost.push(r);if(r.best!=='-')avoidable.push(r);
    }else{
      passed.push(v);
      if(r.W.ok&&r.D.ok){
        const gap=v.time-Math.min(r.W.time,r.D.time);
        if(gap>1e-7)slow.push({gap});
        if(v.hp+1e-7<Math.max(r.W.hp,r.D.hp))blood.push(r);
      }
    }
  }
  return {n:a.length,win:passed.length,lost:lost.length,avoidable:avoidable.length,
    slow:slow.length,wait:round(sum(slow.map(s=>s.gap))),extra:dist(slow,'gap'),
    exposed:new Set(lost.map(r=>r.i+'/'+r.k)).size,blood:blood.length};
}
const profile=a=>({best:count(a.map(r=>r.best)),healthy:count(a.map(r=>r.healthy)),
  methods:Object.fromEntries(methods.map(m=>[m,score(a,m)]))});
const group=(a,f,g)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,g(v)]));
function overview(rows){
  const bank=rows.filter(r=>r.k==='bank');
  const inPair=rows.filter(r=>r.match);
  const effects=group(inPair,r=>r.k,profile);
  const cross=group(inPair,r=>r.k,a=>group(a,r=>r.i,x=>{
    const d=x[0].plan.rule;
    return {pick:d,loss:score(x,'rule').lost,dual:score(x,'dual').lost,wide:score(x,'wide').lost};
  }));
  const shifts={};
  if(cross.fang)for(const [key,g] of Object.entries(cross)){
    const keys=Object.keys(g).filter(i=>cross.bank[i].pick==='W');
    shifts[key]={selected:keys.length,flips:keys.filter(i=>g[i].pick==='D').length,
      riskOff:keys.filter(i=>cross.bank[i].dual>0&&g[i].dual===0).length,
      safeD:keys.filter(i=>g[i].dual===0).length,harmed:keys.filter(i=>g[i].loss>0).length};
  }
  return {bank:profile(bank),risk:group(bank,r=>r.risk,profile),
    gate:group(bank,r=>r.plan.rule,profile),effects,shifts};
}
if(require.main===module){
  const sheets1=sheets(process.argv.includes('--test')?again:first);
  console.log(JSON.stringify(seal(sheets1)));
  if(!process.argv.includes('--seal')){
    const a=simulate(sheets1);
    console.log(JSON.stringify(overview(a)));
    if(process.argv.includes('--scratch')){
      const fs=require('node:fs'),path=require('node:path');
      const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'bl56-'));
      fs.writeFileSync(path.join(dir,'runs.json'),JSON.stringify(a));
      console.log(dir);
    }
  }
}
module.exports={...J,first,again,kinds,screen,choose,signal,sheets,seal,play,rank,reveal,simulate,methods,chosen,score,profile,group,overview};
