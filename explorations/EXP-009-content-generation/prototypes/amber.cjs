'use strict';
const C=require('./four-camp.cjs');
const {B,ids,trip,seedFor,assert,round,shot,summary,clocks,score,cmp,dist,med,count,sum,drive,order,log,late}=C;
const spans=[[4033,4544],[4545,6592],[6593,8640]];
const slot=()=>process.argv.includes('--last')?2:process.argv.includes('--test')?1:0;
const together=arr=>arr.includes(8)&&arr.includes(11);
function find(j){
  const out=[];
  for(const i of ids(...spans[j])){
    const r=trip(i,{stop:'5B'});
    assert(r.report.win&&r.stage==='loot');
    if(together(r.loot))out.push(i);
  }
  return out;
}
function cases(j=slot()){
  const data=require('./amber-draws.cjs');
  return data[j];
}
const start=(i,opt={})=>trip(i,{...opt,stop:'5B'});
const deck={B:1,H:2,G:3,R:4,X:5};
const pos=(text,w=7)=>{
  const ans={},groups=text.split('/'),width=g=>g.length+Number(g.includes('H'));
  const main=groups[0],mid=(w+1)/2;
  function set(code,x){
    for(const c of code){
      assert(!ans[deck[c]]);ans[deck[c]]=[x,1];x+=(c==='H'?2:1);
    }
  }
  if(groups.length===1)set(main,mid-Math.floor(width(main)/2));
  else{
    const l=groups.length>2?width(groups[1])+2:1;
    const r=w-width(groups.at(-1))-width(main);
    const col=Math.max(l,Math.min(mid-Math.floor(width(main)/2),r));
    if(r<l||col>mid||col+width(main)<=mid)return null;
    set(main,col);
    if(groups.length===3)set(groups[1],1);
    set(groups.at(-1),w+1-width(groups.at(-1)));
  }
  return ans;
};
function catalog(w){
  const book=[];
  function add(main,parts){
    if(!main||parts.length>2)return;
    const key=[main,...parts].join('/');
    const where=pos(key,w);
    if(!where)return;
    book.push({id:key,where});
  }
  function place(remaining,main,groups){
    if(!remaining){add(main,groups);if(groups.length===2)add(main,groups.slice().reverse());return}
    const c=remaining[0],next=remaining.slice(1);
    place(next,main,groups);place(next,main+c,groups);
    if(groups.length<2)place(next,main,[...groups,c]);
    groups.forEach((_,j)=>place(next,main,groups.map((g,k)=>k===j?g+c:g)));
  }
  place('BHGR','',[]);
  return book;
}
function plan(k,w=7,wait='now',shield=false){
  const where=pos(k,w);
  assert(where,k+' '+w);
  return {id:k,where,wait,shield};
}
function setup(i,n,opt={}){
  const r=start(i,opt);assert(together(r.loot));assert(r.reward(n));return r;
}
function duel(spec,foe,ts,o={}){
  const f=drive(B.fight(spec,foe),ts,order(o,o.avoid!==false));
  return {win:f.win,left:round(f.me.hp),time:round(f.t),taps:f.inputs.length,heal:round(f.me.ledger.heal),
    absorbed:round(f.me.ledger.absorbed),incoming:round(f.me.ledger.damage),first:f.inputs[0]?.t};
}
if(require.main===module){
  const fs=require('node:fs'),file=require('node:path').join(__dirname,'amber-draws.cjs');
  const selected=spans.map((_,j)=>find(j)),js="'use strict';\n// Generated from 5B rewards by amber.cjs --write\nmodule.exports="+JSON.stringify(selected)+';\n';
  if(process.argv.includes('--write'))fs.writeFileSync(file,js);
  assert.deepEqual(require(file),selected);log({sizes:selected.map(v=>v.length),first:selected[0],groupings:[5,7].map(n=>catalog(n).length)});
}
module.exports={...C,spans,slot,cases,find,start,setup,plan,pos,deck,catalog,duel,together};
