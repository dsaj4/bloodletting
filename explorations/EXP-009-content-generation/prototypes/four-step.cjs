'use strict';
const C=require('./four-prize.cjs');
const {B,assert,batch,trip,clocks,order,drive,presets,round,count,stat,med,score,log,shot,summary}=C;
function move(b,key){
  const q=structuredClone(b);
  if(key==='base')return q;
  const [uid,x,y]=key.split('-').map(Number),p=q.items.find(v=>v.uid===uid);
  assert.equal(Math.abs(p.x-x)+Math.abs(p.y-y),1);
  p.x=x;p.y=y;
  assert(B.fits(p,q.items,B.bottles[q.bottle]));
  return q;
}
const alter=key=>(r,id)=>{if(id==='6B')r.opponent=move(r.opponent,key)};
function variants(){
  const b=B.enemy('elite'),list=['base'],excluded=[];
  for(const p of b.items)for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const n={...p,x:p.x+x,y:p.y+y};
    if(!B.fits(n,b.items,B.bottles[b.bottle]))continue;
    const key=[n.uid,n.x,n.y].join('-'),q=move(b,key),w=B.build(q);
    const sim=B.fight(B.initial(),q);sim.advance(40);
    if(!w.groups.some(g=>g.cap>=12)||!shot(sim,1).some(e=>e.uid===3)){excluded.push(key);continue}
    list.push(key);
  }
  return {list,excluded};
}
function fight(a,spec,p,avoid,enemy){
  const state=C.P.specAt(spec,C.kits[p.id]);
  const f=drive(B.fight(state,enemy),clocks(a)['6B'],order(p,avoid));
  return {win:f.win,left:round(f.me.hp),t:round(f.t),taps:f.inputs.length,loss:f.win?0:1};
}
function sweep(a){
  const {list,excluded}=variants();log({list,excluded});
  const states=a.map(i=>trip(i,{stop:'6B'}).report.spec);
  for(const key of list){
    const q=move(B.enemy('elite'),key),out={key};
    for(const name of ['blind','all','guard','arm','pair','spare','fast','only','lone']){
      const rows=a.map((i,j)=>fight(i,states[j],presets[name==='blind'?'all':name],name!=='blind',q));
      const w=rows.filter(x=>x.win);
      out[name]=[w.length,...(w.length?['left','t','taps'].map(k=>+med(w,k).toFixed(2)):[])];
    }
    log(out);
  }
}
if(require.main===module)sweep(batch());
module.exports={...C,variants,move,alter,sweep};
