'use strict';
// Additional falsification. If there is an easier base choice, the player
// might avoid the entire problem. These are four borrowed temple objects.
const J=require('./carry-choice.cjs');
const {explore,test,probe,pairs,list,source,assert,lines,compare,options,round,dist}=J;
const {wave,join,nWin}=require('./carry-grid.cjs');
const plans=[
  ['wide','hold'],['wide','bs'],['dual','hold'],['slow','blade'],['narrow','blade']
];
function one(arr,change,mode){
  const wins=wave(list(arr,'bank'),{change,...options[mode]});
  const w=join(wins);
  return {change,mode,n:w.length,wins:nWin(w),per:wins.map(nWin),time:dist(w.filter(v=>v.win),'time')};
}
function restricted(arr){
  const a=list(arr,'fang');
  const subset=a.filter(s=>!Object.values(options).some(opt=>probe(s,lines[0],{...opt,change:'dual'}).report.win));
  const out={n:a.length,held:subset.length};
  for(const [origin,change,mode] of [
    ['fang','dual','fang'],['bank','wide','hold'],['bank','slow','blade'],['bank','narrow','blade'],
    ['p1','dual','hold'],['p2','dual','hold'],['cover','dual','hold'],['free','dual','hold']
  ]){
    const runs=subset.map(s=>probe(source(s.i,origin),lines[0],{change,...(options[mode]??{kit:mode})}));
    out[[origin,change,mode].join('-')]=runs.filter(r=>r.report.win).length;
  }
  return out;
}
function choices(arr){
  // A player who has already kept the fang can compare it with waiting
  // using the shield. Check if one response always wins on both bases.
  for(const change of ['wide','dual','slow','narrow']){
    const a=list(arr,'fang');
    const opts=['shield','fang'].map(kit=>a.flatMap(s=>lines.map(line=>probe(s,line,{kit,change,policy:'wait'}))));
    const wins=compare(...opts.map(v=>v.map(r=>r.report)));
    let fangMore=0,shieldMore=0,equal=0;
    for(const [i,r] of opts[0].entries()){
      const z=opts[1][i];
      if(r.report.win&&z.report.win){
        const d=r.hero.hp-z.hero.hp;
        if(Math.abs(d)<1e-7)equal++;else if(d>0)shieldMore++;else fangMore++;
      }
    }
    console.log(JSON.stringify({change,wins,fangMore,shieldMore,equal}));
  }
}
if(require.main===module){
  const arr=process.argv.includes('--test')?test:explore;
  console.log(JSON.stringify(restricted(arr)));
  choices(arr);
  for(const opt of plans)console.log(JSON.stringify(one(arr,...opt)));
}
module.exports={one,restricted,choices};
