'use strict';
// Extra comparisons selected on 513..576. The second set uses the same
// orders and the same two enemies. No order knows either pilot's future.
const J=require('./carry.cjs');
const {assert,settings,explore,test,list,probe,round,source,count,by,compare,result,dist}=J;
for(let n=1;n<=4;n++)settings['p'+n]={kit:'blade',pay:{'6C':n}};
settings.cover={kit:'blade',poses:{'8A':'shield'}};
settings.free={kit:'blade',rest:'forge',poses:{'5B':'shield'}};
const lines=[['elite','rush'],['rush','elite']];
const options={blade:{},shield:{kit:'shield'},three:{kit:'three'},wait:{policy:'wait'},
  hold:{kit:'shield',policy:'wait'},bs:{kits:['blade','shield']},sb:{kits:['shield','blade']}};
function matrix(arr,name,change,line){
  const a=list(arr,name);
  const variants={...options};
  if(name==='fang')Object.assign(variants,{fang:{kit:'fang'},fangWait:{kit:'fang',policy:'wait'},
    fs:{kits:['fang','shield']},sf:{kits:['shield','fang']},fb:{kits:['fang','blade']},bf:{kits:['blade','fang']}});
  const results=Object.fromEntries(Object.entries(variants).map(([k,v])=>[k,a.map(s=>result(probe(s,line,{change,...v})))]));
  const scores={},keys=Object.keys(results);
  const some=(i,ks)=>ks.some(k=>results[k][i].win);
  for(const k of keys)scores[k]=results[k].filter(v=>v.win).length;
  const old=Object.keys(options);
  const flags=a.map((s,i)=>[some(i,old),some(i,keys)].map(Number).join(''));
  const n=a.length;
  if(name==='fang')for(const s of a){
    const base=source(s.i,'bank');
    assert.equal(s.left,base.left);
    assert.equal(s.gold,base.gold-5);
  }
  return {name,change,line:line.join('+'),n,scores,side:compare(results.blade,results.shield),old:count(flags),
    unique:a.filter((s,i)=>flags[i]==='01').map(s=>s.i)};
}
function exact(arr){
  const n=arr.length;
  const out={n,equal:0,firstWins:0,sameBoss:0,post:0};
  const rows=[];
  for(const i of arr){
    const a=source(i,'bank'),b=source(i,'p1');
    assert.equal(a.state.max,b.state.max);assert.equal(a.gold-b.gold,6);
    if(a.left===b.left&&a.last.t===b.last.t)out.sameBoss++;
    if(a.state.hp===b.state.hp)out.equal++;
    const pair=['bank','p1'].map(name=>['blade','shield'].map(kit=>probe(source(i,name),lines[0],{change:'wide',kit})));
    const signs=pair.flat().map(v=>v.report.win?'W':'L').join('');
    const [x,y]=pair.map(g=>g[0]);
    const step=[x,y].map(v=>v.probes[0]);
    if(step.every(p=>p.win))out.firstWins++;
    if(step.every(p=>p.win)&&step[1].after.hp>step[0].after.hp)out.post++;
    rows.push({signs,i,hit:pair.flat().map(v=>v.probes[0].taps).join(''),same:a.state.hp===b.state.hp});
  }
  return {...out,choices:count(rows.map(r=>r.signs)),sameStart:count(rows.filter(r=>r.same).map(r=>r.signs))};
}
function timing(arr,change,rate){
  const line=lines[0],cases=[];
  for(const at of [0,1,2]){
    const a=arr.map(i=>['bank','early'].map(k=>probe(source(i,k),line,{change,rate,at})));
    const eq=a.filter(([x,y])=>x.report.win&&y.report.win&&require('./carry-market.cjs').link(x,y)).length;
    cases.push({at,eq,both:compare(...[0,1].map(j=>a.map(r=>result(r[j])))),stop:count(a.map(r=>result(r[0]).stop))});
  }
  return {change,rate,cases};
}
if(require.main===module){
  const arr=process.argv.includes('--test')?test:explore;
  const log=v=>console.log(JSON.stringify(v));
  log(exact(arr));
  for(const change of ['wide','dual']){
    for(const line of lines){
      for(const k of ['bank','p1','p2','p3','p4','early','cover','free','detour','fang'])log(matrix(arr,k,change,line));
    }
    for(const rate of [.55,.75,1])log(timing(arr,change,rate));
  }
}
module.exports={...J,options,lines,matrix,exact,timing};
