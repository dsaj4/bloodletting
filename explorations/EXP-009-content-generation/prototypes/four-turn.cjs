'use strict';
const C=require('./four.cjs');
const {B,batch,log,stat,cmp,score,series,trip,first,shot,assert,round,count,dist,med,kits,recipe}=C;
function gate(level=8,style='fill',base='all'){
  return {id:base,fn:(f,g,used)=>{
    if(f.foe.shield>0&&g.hit&&!g.pierce)return false;
    if(!used)return g;
    if(style==='fill'){
      const dam=f.foe.groups.find(x=>x.shield&&x.cap===12);
      assert(dam);
      if(+dam.v.toFixed(1)<level)return false;
    }else if(style==='hp'&&+f.foe.hp.toFixed(1)>level)return false;
    else if(style==='time'&&+f.t.toFixed(1)<level)return false;
    return g;
  }};
}
const late=gate();
const cases={
  shop:{shop:true},shop7:{shop:true,pay:7},blind:{avoid:false},clear:{},late:{dam:late},hp:{dam:gate(25,'hp')},
  half:{dam:gate(6)},seven:{dam:gate(7)},nine:{dam:gate(9)},ten:{dam:gate(10)},full:{dam:gate(12)},
  guard:{dam:'guard'},arm:{dam:'arm'},pair:{dam:'pair'},spare:{dam:'spare'},fast:{dam:'fast'},
  together:{dam:'arm',boss:'arm'},spread:{dam:late,boss:'guard'},armEnd:{dam:late,boss:'arm'},
  stdAll:{normal:true,pre:'stdAll'},stdBare:{normal:true,pre:'std',avoid:false},stdG:{normal:true,pre:'stdG',avoid:false}
};
function demo(i,o){
  const r=trip(i,o),b=r.battles.find(b=>b.node==='6B');
  assert(b);
  const shotList=side=>shot(b,side).map(e=>[round(e.t),e.uid,round(e.damage),e.shield,e.blocked]);
  return {result:score(r),picks:r.offers,own:shotList(0),opp:shotList(1),end:[b.reason,round(b.t)]};
}
function main(a){
  for(const rest of ['heal','forge']){
    const base=series(a,{rest});
    for(const [name,opt] of Object.entries(cases)){
      const rows=name==='clear'?base:series(a,{...opt,rest});
      const delay=name==='late';
      const delta=(key,digits=3)=>count(rows.map((x,k)=>x.pass&&base[k].pass?(x[key]-base[k][key]).toFixed(digits):'x'));
      log({n:name,rest,data:stat(rows,base),fix:delay?{time:delta('dtime'),hp:delta('dam',1),click:delta('taps',0),
        failures:rows.filter(v=>!v.win).slice(0,4).map(v=>v.i),saved:rows.filter((v,j)=>v.win&&!base[j].win).map(v=>v.i)}:undefined});
    }
  }
}
if(require.main===module)main(batch());
module.exports={...C,gate,late,cases,demo,main};
