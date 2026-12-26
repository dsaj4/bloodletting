'use strict';
// Added after looking at 513..704. 705..960 is a separate check.
// Compare dual versus wide, requiring two wins before preferring speed.
// This criterion belongs to the experiment, not the game's score.
const J=require('./carry-choice.cjs');
const {explore,test,ids,assert,list,source,probe,count,dist,options,lines,pairs,round}=J;
const extra=ids(705,960);
function evaluate(s,line,rate,mode){
  const both=['wide','dual'].map(change=>{
    const kit=mode==='fixed'?{kit:s.name==='fang'?'fang':'shield',policy:'wait'}:
      mode==='ready'?{kit:s.name==='fang'?'fang':'shield'}:options[mode];
    const r=probe(s,line,{...kit,rate,change});
    return {w:r.report.win,time:r.battles.reduce((t,b)=>t+b.t,0),hp:r.hero.hp,max:r.hero.max,
      first:r.probes[0].left,marks:r.marked};
  });
  const [w,d]=both;
  assert.deepEqual(w.marks,d.marks);
  const lead=(v,positive,negative)=>Math.abs(v)<1e-7?'=':v>0?positive:negative;
  const who=(a,b)=>w.w&&d.w?lead(a-b,'D','W'):w.w?'W':d.w?'D':'-';
  return {sign:who(w.time,d.time),blood:who(d.hp,w.hp),both:w.w&&d.w,delta:w.time-d.time,
    hp:w.hp-d.hp,max:w.max-d.max,mark:d.marks[0],wide:w.w,dual:d.w};
}
function audit(group,line=lines[0],rate=.55,mode='fixed',alternatives=false){
  const n=group.length;
  const rows=group.map(s=>{
    const bank=source(s.i,'bank');
    const a=evaluate(bank,line,rate,mode),b=evaluate(s,line,rate,mode);
    const flip=a.sign==='W'&&b.sign==='D';
    let old,cover;
    if(flip&&alternatives){
      old=Object.values(options).some(o=>probe(bank,line,{change:'dual',rate,...o}).report.win);
      cover=evaluate(source(s.i,'cover'),line,rate,'fixed').dual;
    }
    return {mark:a.mark,pair:a.sign+b.sign,blood:a.blood+b.blood,both:b.both,
      fast:b.delta,gap:b.hp,old,cover,flip};
  });
  const cases=rows.filter(r=>r.flip);
  return {line:line.join('+'),mode,n,rate,pair:count(rows.map(v=>v.pair)),blood:count(rows.map(v=>v.blood)),
    split:Object.fromEntries([1,2].map(m=>[m,count(rows.filter(v=>v.mark===m).map(v=>v.pair))])),
    saved:dist(cases,'fast'),gap:dist(cases,'gap'),flip:cases.length,revived:cases.filter(r=>r.old).length,
    covered:cases.filter(r=>r.cover).length};
}
function auditCover(group){
  const rows=group.map(s=>{
    const i=s.i,score=k=>evaluate(source(i,k),lines[0],.55,'fixed');
    const base=score('bank'),ret=score('fang'),alt=score('cover');
    const a=source(i,'bank'),z=source(i,'cover');
    return {i,v:base.sign+ret.sign+alt.sign,b:base.blood+ret.blood,
      diff:round(z.time-a.time),hpGain:round(z.hero.hp-a.hero.hp)};
  });
  return {paths:count(rows.map(r=>r.v)),time:dist(rows,'diff'),gain:dist(rows,'hpGain'),
    exceptions:rows.filter(r=>r.v==='WDW'||r.b!=='WW')};
}
if(require.main===module){
  const arr=process.argv.includes('--test')?extra:explore.concat(test),group=list(arr,'fang');
  const log=v=>console.log(JSON.stringify(v));
  log({tested:arr.length,n:group.length});
  log(auditCover(group));
  for(const rate of [.55,.75,1])log(audit(group,lines[0],rate,'fixed',true));
  log(audit(group,lines[0],.55,'ready',true));
  for(const line of pairs.slice().filter(p=>p.join()!==lines[0].join())){
    const v=audit(group,line);
    log([v.line,v.pair]);
  }
}
module.exports={extra,evaluate,audit};
