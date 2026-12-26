'use strict';
const C=require('./timing-pair.cjs');
const {act,first,test,summary,stats,cmp,count,assert,round,shot}=C;
// Use only starting items. Each entry states the first-release rule for 5B
// and 8A, then the (unchanged) layout and subsequent tie break.
const choices={
  seen:['seen','seen','pair'],line:['line','line','pair'],now:['now','now','pair'],
  fixed:['line','line','arm'],guard:['now','now','guard'],all:['now','now','all'],
  spare:['line','line','hshield'],shield:['line','line','pair','shield'],
  read:['now','read','pair'],blind:['read','read','arm']
};
const plans={heal:{},forge:{rest:{'7A':'forge'}},paid:{shop:r=>{assert(r.refine(2,'hit'))}}};
function travel(i,name,route){
  const [p,z,k,s='hit']=choices[name];
  const r=act(i,p,z,k,k,s,s,plans[route]),[,a,b]=r.battles;
  assert.equal(b.node,'8A');assert.equal(b.moves,0);assert.equal(r.gold,route==='paid'?36:42);
  const x=summary(a,i),y=summary(b,i);
  assert.equal(b.spec.items.find(v=>v.uid===2).hit||0,+(route!=='heal'));
  return {i,pre:x.left,shop:x.end,start:y.start,max:b.spec.max,win:y.win,left:y.left,
    end:y.end,n:x.taps+y.taps,gold:r.gold};
}
function report(batch){
  for(const [route,names] of [['forge',['seen','line','shield','fixed','guard','all','spare']],
    ['paid',['seen','line']],['heal',['seen','line','fixed','guard','read','blind','spare']]]){
    const rows=batch.map(i=>Object.fromEntries(names.map(n=>[n,travel(i,n,route)])));
    for(const n of names){
      const list=rows.map(row=>row[n]),base=rows.map(row=>row.seen);
      const loses=list.filter(x=>!x.win).map(x=>x.i);
      const both=rows.filter(({seen,[n]:v})=>v.pre>=seen.pre&&v.win&&v.left>=seen.left);
      const easy=both.filter(({seen,[n]:v})=>v.n<=seen.n);
      console.log(JSON.stringify({route,n,loses,start:cmp(list,base,'start'),vs:cmp(list,base),both:both.length,
        easy:easy.length,less:easy.filter(({seen,[n]:v})=>v.n<seen.n).length,
        other:rows.filter(({seen,[n]:v})=>v.pre<seen.pre||!v.win||v.left<seen.left).slice(0,2).map(v=>v.seen.i)}));
    }
    if(route==='paid')for(const {line,seen} of rows)assert.deepEqual([line.start,line.left,line.end,line.win],[seen.start,seen.left,seen.end,seen.win]);
  }
}
if(require.main===module)report(process.argv.includes('--test')?test:first);
module.exports={...C,choices,plans,travel,report};
