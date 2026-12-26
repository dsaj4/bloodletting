'use strict';
const C=require('./timing-floor.cjs'),P=require('./timing-play.js');
const {B,assert,clocks,first,test,run,eligible,stats,summary,dist,count,round,cmp,duel,shot,by}=C;
const {kits,order}=P;
function act(i,pre='seen',boss=pre,kit='pair',end=kit,s='hit',z=s,o={}){
  return run(i,{loot:0,poses:{'5B':kits[kit],'8A':kits[end]},
    policy:{'5B':order(pre,s),'8A':order(boss,z)},...o});
}
function reach(i){
  const r=act(i),[,a,b]=r.battles;
  assert.equal(a.node,'5B');assert.equal(b.node,'8A');
  assert.deepEqual(a.spec.items,b.spec.items);
  assert.equal(a.spec.extra,b.spec.extra);
  assert.equal(a.spec.heart,b.spec.heart);assert.equal(b.moves,0);
  return {i,pre:a,boss:b};
}
function replay(row,key,wait,priority='hit',kit='pair',ts){
  const b=row[key];
  return duel(b,ts||clocks(row.i)[b.node],order(wait,priority),kits[kit]);
}
function basics(batch){
  const log=x=>console.log(JSON.stringify(x));
  const a=batch.map(reach);
  log({n:a.length,marks:count(a.map(e=>e.pre.spec.extra)),start:count(a.map(e=>[e.pre.start,e.boss.start]))});
  for(const k of ['pre','boss']){
    const gather=(p,s,kit)=>a.map(x=>summary(replay(x,k,p,s,kit),x.i));
    const now=gather('now'),line=gather('line');
    const lead=k==='pre'?now:line;
    log({k,now:stats(now),line:stats(line),vs:cmp(now,line),carry:cmp(now,line,'end'),delta:dist(now.map((x,j)=>({d:x.left-line[j].left})),'d')});
    const nowG=gather('now','shield'),lineG=gather('line','shield');
    const max=(x,y)=>x.map((v,j)=>v.left>=y[j].left?v:y[j]);
    log({k,nowG:stats(nowG),lineG:stats(lineG),vs:cmp(nowG,lineG),best:cmp(max(now,nowG),max(line,lineG))});
    const alt={};
    for(const kit of Object.keys(kits)){
      const early=gather('now','hit',kit),late=gather('line','hit',kit);
      alt[kit]=[stats(early).slice(1,6),stats(late).slice(1,6),cmp(early,lead),cmp(late,lead)];
    }
    log({k,alt});
    log({k,seen:cmp(gather('seen'),lead),read:cmp(gather('read'),line)});
  }
}
if(require.main===module)basics(process.argv.includes('--test')?test:first);
module.exports={...C,P,kits,order,act,reach,replay,basics};
