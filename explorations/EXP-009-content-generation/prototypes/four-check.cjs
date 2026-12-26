'use strict';
const C=require('./four-step.cjs');
const {B,round,log,batch,score,trip,stat,series,cmp,late,med,gate,prize,group,offered,shot,count,add,kits,assert,alter}=C;
function bonusPlan(r){
  const p=r.item(4);
  if(!p)return 'all';
  if(p.n===8)return add(r,'shield');
  assert(p.n>=15);
  return {id:'relic',where:{...kits.all,4:[1,p.n===17?1:4]}};
}
const post={dam:late,reward:ns=>[8,16,17,15].find(n=>ns.includes(n))||0,boss:bonusPlan};
function compare(a){
  const f=(o,rest='forge')=>series(a,{...o,rest});
  const heal=f({dam:late},'heal'),forge=f({dam:late}),clear=f({}),held=f({dam:late},'stay');
  const wins=rows=>rows.filter(v=>v.win);
  const g=rows=>({w:wins(rows).length,z:cmp(rows,forge),rest:cmp(rows,heal),left:med(wins(rows),'left')});
  const rescued=forge.filter((x,j)=>x.win&&!clear[j].win).map(v=>v.i);
  log({total:a.length,heal:g(heal),forge:g(forge),clear:g(clear),held:g(held),saved:rescued.length,
    lateLoss:forge.filter(x=>!x.win).map(x=>x.i),before:count(forge.map(x=>x.max)),
    fastVsRest:count(heal.map((x,j)=>x.seconds>forge[j].seconds?'short':x.seconds===forge[j].seconds?'equal':'long')),
    welfare:cmp(forge,held),same:cmp(heal,f({},'heal'))});
  for(const [n,o] of Object.entries({skip:{shop:true},shop7:{shop:true,pay:7},all:{dam:late,boss:'guard'},
    spread:{pre:'guard'},post,adaptive:{dam:late,boss:r=>r.hero.hp<50?'guard':'all'},
    noBlade:{dam:'fast'},std:{normal:true,pre:'stdG',avoid:false}})){
    const r=a.map(i=>trip(i,{...o,rest:'forge'})),rows=r.map(score);
    log({n,...g(rows),taps:med(wins(rows),'taps'),takes:n==='post'?count(r.map(v=>v.offers[2][2])):undefined,
      alter:rows.filter(v=>v.changes>0).length,vs:wins(rows).filter(x=>!forge[x.i-a[0]].win).map(x=>x.i)});
  }
}
function items(a){
  const all=offered(a);
  for(const n of [8,9,11,1,5]){
    const rows=group(all,n);
    const f=(o,rest)=>rows.map(i=>trip(i,{...o,rest}));
    for(const rest of ['heal','forge']){
      const base=f({dam:late},rest).map(score);
      for(const how of (n===1?['join']:n===5?['only']:['join','shield'])){
        const logs=f(prize(n,how,false,true),rest),data=logs.map(score);
        const backs=f(prize(n,how),rest).map(score);
        const fired=logs.map(r=>{
          const b=r.battles[2];let through=0,shield=false;
          for(const e of b.events){
            if(e.side&&e.type==='unshield')shield=false;
            if(e.type!=='fire')continue;
            if(e.side&&e.shield)shield=true;
            if(shield&&!e.side&&e.damage>0&&n===9)through++;
          }
          return [through,b.me.heal];
        });
        const W=data.filter(x=>x.win);
        log({n,rest,how,N:rows.length,w:W.length,back:backs.filter(v=>v.win).length,vs:cmp(data,base),
          restore:cmp(data,backs),dam:med(data,'dam'),camp:round(med(data,'camp')),time:med(data,'dtime'),
          left:W.length?med(W,'left'):null,through:fired.filter(v=>v[0]).length,heal:count(fired.map(v=>v[1]))});
      }
    }
  }
}
function check(a){
  const ref=series(a,{dam:late});
  for(const key of ['3-4-3','7-6-2','6-2-1','4-3-3'])for(const avoid of [true,false]){
    const result=series(a,{before:alter(key),avoid});
    log({key,avoid,data:stat(result,ref),all:count(result.map(v=>v.atDam))});
  }
}
if(require.main===module)({compare,items,check}[process.argv[2]]||compare)(batch());
module.exports={...C,post,compare,items,check};
