'use strict';
const C=require('./timing.cjs');
const {B,clocks,first,test,eligible,drive,stats,cmp,summary}=C;
function catalog(){
  const h=B.initial();h.items.push(B.piece(4,5));h.bottle=1;
  const book=new Map();
  let all=0;
  function place(j,slots){
    if(j<4){
      const p=h.items[j],size=B.dimensions(p)[0];
      for(let x=0;x<=8-size;x++){
        const used=x?Array.from({length:size},(_,i)=>x+i):[];
        if(used.some(u=>slots.includes(u)))continue;
        p.x=x;p.y=Number(!!x);
        place(j+1,slots.concat(used));
      }
      return;
    }
    if(!slots.includes(4))return;
    const s=B.build(h),g=s.byCell[[4,1]];
    if(g.cap>=14||s.groups.length<2)return;
    all++;
    const id=g=>g.parts.map(p=>({1:'B',2:'G',5:'H'})[p.n]).sort().join('');
    const name=id(g)+'/'+s.groups.filter(z=>z!==g).map(id).sort().join('/');
    if(!book.has(name))book.set(name,Object.fromEntries(h.items.filter(p=>p.x).map(p=>[p.uid,[p.x,1]])));
  }
  place(0,[]);return {all,book:Object.fromEntries(book)};
}
function rule(wait=true,anti=true,reverse=false){
  return (f,g,fired,groups)=>{
    if(!fired&&wait&&f.me.pool+(B.wetCharge(g)?0:g.cap)<f.me.row-1e-8)return false;
    if(anti&&f.foe.shield>0&&g.hit&&!g.pierce)return false;
    return reverse?groups.at(-1):g;
  };
}
function duel(b,ts,policy,pose){
  const spec=structuredClone(b.spec);
  if(pose)for(const p of spec.items)[p.x,p.y,p.r=0]=pose[p.uid]||[0,0];
  const f=drive(B.fight(spec,B.enemy(b.type)),ts,policy);
  return {...b,spec,win:f.win,left:f.me.hp,t:f.t,restore:f.win?Math.min(f.me.max-f.me.hp,.55*f.me.max):0,
    events:f.events,inputs:f.inputs,me:f.me.ledger,enemy:f.foe.ledger};
}
function inputs(i){
  const cols={};
  for(const type of ['rush','elite','boss'])cols[type]=C.sample(i,'split','line',type);
  return {i,cols};
}
function main(batch){
  const {all,book}=catalog(),log=x=>console.log(JSON.stringify(x));
  const a=eligible(batch).map(inputs);
  log({all,book,n:a.length});
  for(const [name,pose] of Object.entries(book)){
    const out={name};
    for(const type of ['rush','elite','boss']){
      const result=wait=>a.map(({i,cols})=>{
        const b=cols[type];return summary(duel(b,clocks(i)[b.node],rule(wait),pose),i);
      });
      const now=result(false),line=result(true);
      out[type]=[stats(now).slice(1,3),stats(line).slice(1,3),cmp(now,line)];
    }
    log(out);
  }
}
if(require.main===module)main(process.argv.includes('--test')?test:first);
module.exports={...C,rule,duel,catalog,inputs,main};
