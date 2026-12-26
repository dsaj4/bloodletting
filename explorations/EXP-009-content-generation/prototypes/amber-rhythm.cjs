'use strict';
const C=require('./amber-audit.cjs');
const {B,log,menu,mix,trip,score,round,shot,clocks,paired,med,high,stats,cmp,count,assert,prepare}=C;
function rhythms(a){
  const sets=[];
  for(let variant=0;variant<8;variant++){
    const run=(o,n)=>a.map(i=>{
      const clock={...clocks(i),'8A':clocks(i+variant)['8A']};
      const r=trip(i,n,{...o,clock,keep:8}),v=score(r);
      const b=r.report;assert.equal(b.node,'8A');
      return {...v,delay:round(shot(b)[1].t),hp:r.hero.hp};
    });
    const pair=run(mix,11),slow=run(menu.slow,8),fast=run(mix,8),cheap=run(menu.plain,11);
    const best=[run({...menu.slow,pay:2},8),slow,run({...menu.slow,pay:4},8),run(menu.early,8)].reduce(high);
    sets.push(pair.map((v,j)=>({i:v.i,gap:[12,18,24,30,36,48,60,72][(v.i+variant-1)%8],pair:v,slow:slow[j],fast:fast[j],
      cheap:cheap[j],best:best[j],early:v.delay<11.375,win:Math.sign(v.left-slow[j].left)})));
  }
  const all=sets.flat(),statsOf=list=>{
    const vs=k=>cmp(list.map(x=>x.pair),list.map(x=>x[k]));
    return {n:list.length,late:list.filter(x=>!x.early).length,slow:vs('slow'),best:vs('best'),fast:vs('fast'),less:vs('cheap')};
  };
  log({stock:statsOf(sets[0]),all:statsOf(all),early:statsOf(all.filter(v=>v.early)),late:statsOf(all.filter(v=>!v.early))});
  const flips=a.map((i,j)=>new Set(sets.map(batch=>batch[j].win)).size>1);
  log({flips:flips.filter(Boolean).length,example:sets.map(z=>[z[0].gap,z[0].pair.left,z[0].slow.left])});
  for(const [gap,group] of Object.entries(Object.groupBy(all,x=>x.gap)))log({gap,...statsOf(group)});
}
if(require.main===module)rhythms(paired());
module.exports={...C,rhythms};
