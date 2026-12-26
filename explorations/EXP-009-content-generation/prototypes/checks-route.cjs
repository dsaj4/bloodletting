'use strict';
// The branch, entrance and two-offer tests. No changes to game files or loot tables.
const J=require('./journey.cjs');
const {assert,plans,round,route,summary,old,schedule,runSet,count,masks,at,state}=J;
const {config,ids}=require('./slots.cjs');
const ready=(via,kind,more={})=>({via,kit:Object.fromEntries(ids.map(id=>[id,kind])),...more});
const win=o=>runSet(o).filter(x=>x==='win').length;
function prior(){
  return Object.fromEntries(['SSS','SJS','JJJ','JSS','SSJ','JSJ','SJJ','JJS'].map(k=>
    [k,['ready','feed','feed-clear'].map(p=>count(runSet(old(k,p))))]));
}
function cube(o={}){
  return masks.map(a=>masks.map(b=>win(schedule(a,b,o))));
}
const link=(uid,x=4)=>(r,p)=>({...p,[uid]:[x,4]});
const shift=(uid)=>Object.fromEntries(ids.map(id=>[id,link(uid)]));
function control(){
  const split={temple:'split'},neither={tide:false,blade:false};
  const mute=(r,p)=>{
    // Synthetic diagnostic, keeps the 4 L and 3 strike. Suppress the hook only on 6B.
    r.item(r.acquired.blade).pierce=-1;
    return p;
  };
  const undo=(r,p)=>{delete r.item(r.acquired.blade).pierce;return p};
  const variants={
    empty:schedule('base','base',neither),
    noDealsSplit:schedule('base','base',{...neither,...split}),
    onlyB:schedule('pierce','pierce',{...split,tide:false}),
    onlyC:schedule('tide','tide',{...split,blade:false}),
    taken:schedule('pierce','all',split),
    unhook:schedule('pierce','all',{...split,edit:{'6B':mute,'8A':undo}}),
    side:schedule('pierce','all',{...split,edit:{'6B':link(4,1)}}),
    existing:schedule('base','base',{...split,...neither,edit:shift(1)}),
    existingShield:schedule('base','base',{...split,...neither,edit:shift(3)}),
    steady:ready('5B','base',{blade:false}),steadyRush:ready('5B','direct',{blade:false}),
    spare:ready('5B','base',{...split,blade:false,edit:shift(1)}),
    spare2:ready('5B','base',{...split,blade:false,edit:shift(3)}),
    switch:ready('5B','pierce',split),
    slow:{...old('SJS'),policy:{'6B':'feed'}},
    smarter:{...old('SJS'),policy:{'6B':'feed-clear'}}
  };
  return Object.fromEntries(Object.entries(variants).map(([k,o])=>[k,count(runSet(o))]));
}
function cheap(order){
  const o={via:'5B',temple:'split',kit:{},edit:{}};
  [...order].forEach((c,i)=>{
    if(c==='P')o.kit[ids[i]]='pierce';
    else o.edit[ids[i]]=link(c==='S'?3:1);
  });
  return o;
}
function substitute(){
  const orders=[''];
  for(let i=0;i<3;i++)orders.splice(0,orders.length,...orders.flatMap(p=>['S','B','P'].map(k=>p+k)));
  const sets=orders.map(order=>runSet(cheap(order)));
  const ranked=orders.map((o,i)=>[o,sets[i].filter(x=>x==='win').length]).sort((a,b)=>b[1]-a[1]);
  return {best:ranked.slice(0,4),noAnswer:plans.map((_,i)=>i).filter(i=>sets.every(v=>v[i]!=='win'))};
}
function shuffled(){
  let seed=4401;
  return ids.map(()=>{
    const a=[...plans];
    for(let i=a.length-1;i>0;i--){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const j=Math.floor((i+1)*seed/4294967296);
      [a[j],a[i]]=[a[i],a[j]];
    }
    assert.equal(new Set(a).size,plans.length);
    return a;
  });
}
function review(n,order,bonus=false,opts={}){
  const cfg=config(n,order,bonus),tables=shuffled();
  return plans.map((times,i)=>state(route({...cfg,times,clocks:Object.fromEntries(ids.map((id,j)=>[id,tables[j][i]])),...opts})));
}
function stress(){
  const results={};
  for(const [n,best] of [[2,'FPF'],[4,'FPF'],[6,'PPF'],[8,'FFF'],[11,'FPF']]){
    const a=review(n,'PPP'),b=review(n,'FFF'),c=review(n,best);
    const wins=s=>s.filter(x=>x==='win').length;
    results[n]={fixed:[wins(a),wins(b)],adapt:wins(c),
      save:c.filter((r,i)=>r==='win'&&a[i]!=='win'&&b[i]!=='win').length,
      give:c.filter((r,i)=>r!=='win'&&(a[i]==='win'||b[i]==='win')).length,
      noPact:wins(review(n,'FFF',false,{blade:false}))};
  }
  return results;
}
function detail(n,order,i,bonus=false){
  const r=route({...config(n,order,bonus),times:plans[i]});
  return {seed:r.seed,early:r.log.early,verdict:state(r),
    entries:r.battles.slice(1).map(b=>[round(b.start),round(b.left),round(b.t),round(b.me.damage),round(b.me.absorbed),round(b.enemy.absorbed)])};
}
if(require.main===module){
  for(const name of process.argv.slice(2)){
    const methods={prior,control,substitute,stress,base:()=>cube(),split:()=>cube({temple:'split'}),
      hit:()=>cube({afterCamp:'hit'}),case:()=>['PPP','FFF','FPP','FPF'].map(o=>detail(2,o,56))};
    console.log(name,JSON.stringify(methods[name]()));
  }
}
module.exports={prior,cube,control,link,shift,cheap,substitute,stress,review,detail};
