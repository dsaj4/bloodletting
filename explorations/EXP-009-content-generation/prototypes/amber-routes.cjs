'use strict';
const C=require('./amber-pair.cjs');
const {B,log,assert,round,cases,paired,prepare,trip,score,rows,stats,high,cmp,med,count,shot,sell,late,mix,eligible}=C;
function combine(r,ids,wait='now'){
  const pieces=ids.map(id=>r.item(id)),width=pieces.reduce((a,p)=>a+B.dimensions(p)[0],0);
  const where={};let x=Math.ceil((r.box.w-width+1)/2);
  for(const p of pieces){where[p.uid]=[x,1];x+=B.dimensions(p)[0]}
  return {id:pieces.map(p=>p.n).join('+'),where,wait};
}
const carries=(r,n)=>r.hero.items.find(p=>p.n===n);
function dominant(r){
  const f=carries(r,8),a=carries(r,11);
  return combine(r,f&&a?[2,f.uid,a.uid]:f?[2,3,f.uid]:a?[1,2,a.uid]:[1,2,3]);
}
function mustSell(r,uid){
  if(r.item(uid))sell(r,uid);
}
// Missing R denotes a passed reward. Keep one of each part, selling surplus only after
// seeing the shelf. The order of checks, not the case number, determines the decisions.
function trading({cap=0,cash=false,liquidate=false,always=false}={}){
  return {shop:true,boss:dominant,trade:r=>{
    r.trades=[];r.rolls=0;r.bought=0;
    const want=carries(r,8)?11:8;
    if(!carries(r,want)){
      for(let step=0;step<=cap;step++){
        const k=r.shelf.findIndex((n,j)=>n===want&&(j!==4||!cash));
        const price=k===4?7:12;
        if(k>=0&&r.can(price,k===4)){
          assert(r.buy(k));r.bought=want;r.trades.push([k,price]);break;
        }
        if(step===cap)break;
        const blood=!cash&&r.hero.hp-4>=.6*r.hero.max;
        if(!blood&&!r.can(4))break;
        assert(r.reroll(blood));r.rolls++;r.trades.push([blood?'hp':'gold',4]);
      }
    }
    const saved=dominant(r).where;
    for(const p of [...r.hero.items]){
      if(saved[p.uid]||!liquidate&&r.gold>=36)continue;
      sell(r,p.uid);
    }
    const max=Math.min(always?10:6,Math.floor(r.gold/6));
    for(let k=0;k<max;k++)assert(r.refine(2,'hit'));
  }};
}
const takeBonus=r=>{
  const want=carries(r,8)?11:8;
  return [want,16,17,15].find(n=>r.loot.includes(n))||0;
};
function bonus(r){
  const x=dominant(r),p=r.item(r.uid);
  if(p.n>=15)x.where[p.uid]=[r.box.w,p.n===17?1:4];
  return x;
}
const extra={prize:takeBonus,boss:bonus};
const menu={
  plain:{shop:true,pay:5,boss:'HRX'},six:mix,bothSold:{shop:true,trade:r=>{sell(r,1);sell(r,3)},pay:'max',boss:'HRX'},
  separate:{shop:true,pay:6,trade:r=>sell(r,3),boss:'HRX/B'},
  fast:{shop:true,pay:5,boss:'HRX/B'},early:{shop:true,pay:5,boss:'HGRX'},slow:{shop:true,pay:3,boss:'HGRX'},
  trade:trading(),reroll:trading({cap:4}),hunt:trading({cap:9,liquidate:true}),money:trading({cap:4,cash:true}),
  dam:{dam:'HRX',boss:'HRX'},damForge:{dam:'HRX',boss:'HRX',rest:'forge'},
  start:{boss:'HRX'},startForge:{boss:'HRX',rest:'forge'},extra,more:{...extra,rest:'forge'},
  original:{boss:'BHG'},up:{shop:true,boss:'BHG',pay:5},reserve:{shop:true,boss:'HGR',pay:5}
};
function routes(a,keep){
  const run=(n,o)=>a.map(i=>trip(i,n,{keep,...o}));
  const other=19-keep,base=run(other,mix).map(score);
  const all={};
  for(const [name,n] of [['mixed',other],['double',keep],['skip',0],['third',r=>r.offer.find(v=>![8,11].includes(v))]]){
    all[name]=[];
    const plans=name==='mixed'||name==='double'?Object.entries(menu):
      Object.entries(menu).filter(([key])=>['trade','reroll','hunt','money','extra','more','original','up'].includes(key));
    for(const [key,opt] of plans){
      const out=run(n,opt),data=out.map(score);
      all[name].push(data);
      const can=out.filter(r=>r.bought).length;
      log({keep,name,key,stats:stats(data),vs:cmp(data,base),got:can,extra:key==='extra'?count(out.map(r=>r.item(r.uid).n)):undefined,
        less:data.filter((v,j)=>v.left<base[j].left).slice(0,3).map(x=>x.i)});
    }
  }
  const top=Object.fromEntries(Object.entries(all).map(([n,v])=>[n,v.reduce(high)]));
  const challengers=[top.double,top.skip,top.third].reduce(high);
  log({keep,oracle:true,vs:cmp(top.mixed,challengers),vsBase:cmp(base,challengers),
    mixed:stats(top.mixed),double:stats(top.double),skip:stats(top.skip),third:stats(top.third),
    both:cmp(top.mixed,top.double),end:cmp(top.mixed,challengers,'end'),
    other:a.filter((i,j)=>challengers[j].left>top.mixed[j].left).slice(0,5)});
}
if(require.main===module){
  const a=paired();
  for(const n of [8,11])routes(a,n);
}
module.exports={...C,combine,carries,dominant,trading,extra,bonus,menu,routes};
