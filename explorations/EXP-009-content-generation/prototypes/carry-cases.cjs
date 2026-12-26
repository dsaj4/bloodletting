'use strict';
// Four deliberately selected cases for the offline page. The JSON contains
// exact replays rounded only for display. Regenerate with --write.
const J=require('./carry-choice.cjs');
const {assert,options,probe,result,source,round,stamp}=J;
const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'carry-data.js');
const histories=['bank','fang','p1','early','detour','cover'];
const seeds=[524,525,728,735],rates=[.55,.75,1],bases=['wide','dual'];
const routes=[['elite','rush'],['rush','elite'],['left','rush'],['right','left']];
const layouts=['hold','blade','bs','shield','wait'];
const types=['shield','blade','fang'];
function order(r){
  while((r.item(2).hit||0)<5)assert(r.refine(2,'hit'));
}
function pack(){
  const states={},summary={},data=[],idx={},intern=new Map();
  let simulations=0;
  const add=v=>{
    const k=JSON.stringify(v);
    if(!intern.has(k)){intern.set(k,data.length);data.push(v)}
    return intern.get(k);
  };
  for(const i of seeds){
    states[i]=histories.map(name=>{
      const s=source(i,name);
      return [round(s.left),s.state.hp,s.state.max,s.state.gold,s.state.hit,round(s.time)];
    });
    summary[i]=source(i,'bank').first;
    assert(summary[i].includes(8));
    for(const [l,line] of routes.entries())for(const [t,rate] of rates.entries())for(const at of [0,1,2]){
      for(const [m,mode] of layouts.entries()){
        const key=[i,l,t,at,m].join('/');
        idx[key]=[...histories,'use'].map(name=>bases.map(change=>{
          const take=name==='use';
          const s=source(i,take?'fang':name);
          const o=take?{kit:'fang',policy:options[mode].policy}:options[mode];
          const r=probe(s,line,{...o,change,rate,...(at===2?{}:{at,order})});
          const v=result(r);
          simulations++;
          const just=r.bills[0];
          const cost=just?just.before.gold-just.after.gold:0;
          const row=[r.pre.hp,r.initial.hp,r.initial.max,r.initial.extra,r.initial.gold,cost,
            v.stop,v.time,v.gold,r.hero.max,round(r.hero.hp),v.taps,
            ...r.probes.map(b=>[types.indexOf(b.kit),b.before.hp,b.before.hit,b.time,b.left,b.after.hp,b.after.max,b.after.gold])];
          return add(row);
        }));
      }
    }
  }
  const sample=(k,o,b)=>data[idx[k][o][b]];
  assert.equal(sample('524/0/0/2/0',0,1)[6],'2');
  assert.equal(sample('524/0/0/2/0',6,1)[7],22.7);
  assert.equal(sample('525/0/0/2/1',0,0)[6],'2');
  assert.equal(sample('525/0/0/2/1',2,0)[6],'W');
  assert.equal(sample('525/0/0/2/2',0,0)[6],'W');
  for(const j of [0,1])for(const k of [0,1,2,3]){
    const x=sample('524/'+k+'/2/0/1',0,j),y=sample('524/'+k+'/2/0/1',3,j);
    assert.deepEqual(x.slice(6),y.slice(6));
  }
  return {states,summary,idx,data,simulations};
}
if(require.main===module){
  const value=pack(),body='// From carry-cases.cjs --write. Read with carry.html.\nconst CARRY = '+JSON.stringify(value)+';\n';
  if(process.argv.includes('--write'))fs.writeFileSync(file,body);
  assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),body);
  console.log('verified',value.simulations,'cases,',Object.keys(value.idx).length,'settings,',value.data.length,'rows,',body.length,'bytes');
}
module.exports={pack};
