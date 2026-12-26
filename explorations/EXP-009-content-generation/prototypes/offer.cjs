'use strict';
// T-049. Play from the first node for every result. No inventory, health, rewards or fight stats injected.
const I=require('./choice-study.cjs');
const {B,assert,plans,standard,trial,layout,brief,count,end,round,melt,blood,spend}=I;
const seq=(a,n)=>Array.from({length:n},(_,i)=>a+i),normal=seq(1,12),elite=seq(8,10);
function offered(seed){
  const r=new B.Run(seed),a=r.draw(normal,3);r.stock();
  return [a,r.draw(elite,3)];
}
const triplet=items=>items.slice().sort((a,b)=>a-b).join('/');
function catalogue(last=4096){
  const groups=new Map(),seedFor={};
  for(let seed=0;seed<last;seed++){
    const [a,b]=offered(seed);
    if(!a.includes(9))continue;
    const key=triplet(b);
    if(!groups.has(key))groups.set(key,seed);
    for(const n of b)seedFor[n]??=seed;
  }
  assert.equal(groups.size,120);
  return {groups,seedFor};
}
const groups=catalogue();
// Original T-048 seed 4 and hypothesis. Only 5B separates reward and shop.
// A physically present but unused claw at (2,4) is a deliberate negative control.
function original(n,how='cash',p={}){
  const ready=(r,node)=>{
    if(!n||how==='store'||how==='cash'||how==='use'&&node==='8A')return layout('base',r);
    const id=r.acquired['3B'],pos=layout('base',r);
    if(how==='old'||how==='ghost'){
      pos[2]=[2,1];if(how==='ghost')pos[id]=[2,4];return pos;
    }
    if(how==='bottom')return {1:[1,5],2:[2,1],3:[5,5],[id]:[4,1]};
    pos[id]=n===16?[1,5]:[4,4];return pos;
  };
  return {road:7,seed:4,first:9,now:1,
    kits:{'1A':'join','3B':'first','5B':r=>ready(r,'5B'),'8A':r=>ready(r,'8A')},
    reward:r=>r.node.id==='3B'?n:0,
    later:r=>{
      if(n&&(how==='cash'||how==='use'))melt(r,r.acquired['3B']);
      if(p.tip)melt(r,r.acquired.first);
      spend(r);
    },hits:p.forge?['7A']:[]};
}
const bend=(hurt=false)=>standard.filter(t=>t>=(hurt?8.4:6)-1e-8);
const starts={blade:r=>assert(r.refine(1,'pierce')),hammer:'pierce',attack:2};
function kit(r,name,n){
  const points={1:[1,5],2:[2,4],3:[5,1],4:[5,5]};
  const solo={2:[2,4]},low={2:[2,1]};
  const id=r.acquired['3B'];
  const maps={solo,low,base:points,bonus:{...low,[id]:[4,1]},link:{...solo,[id]:[4,4]},
    sword:{...low,1:[4,1]},tip:{...low,4:[4,1]},shield:{...low,3:[4,1]},
    upper:{...solo,3:[4,4]},swordTop:{...solo,1:[4,4]},tipTop:{...solo,4:[4,4]},
    late:{...low,[r.acquired['6A']]:[4,1]}};
  const pos=typeof name==='function'?name(r):maps[name];
  assert(pos);
  if(n>=15&&r.item(id)&&name!=='park'){
    pos[id]=n===17?[1,1]:[5,4];
  }
  for(const uid of Object.keys(pos))if(!r.item(+uid))delete pos[uid];
  return pos;
}
// Same 3B offer, only the first release time differs in the paired runs.
// 5A is the last shop on road 4/5. The 6A reward is unknown at 3B.
function decision(n,hurt=false,opts={}){
  const {seed=64,road=4,start='blade',sell=false,off='134',x=1,red=false,rest=false,after=0,late=0}=opts;
  const def=!n||sell||n>=15?'solo':'bonus';
  const before=opts.before||def,boss=opts.boss||def;
  function choose(r,pos){
    if(pos==='park')return {2:[2,4]};
    return kit(r,pos,n);
  }
  assert([4,5,7].includes(road));
  const lane=I.roads[road][road===7?4:5];
  const o={road,seed,first:9,now:starts[start],heart:opts.heart||0,
    clocks:{'1A':standard,'3B':bend(hurt)},hits:rest?[]:['7A'],
    kits:{'1A':'direct','3B':'first',[lane]:r=>choose(r,before),
      '8A':r=>choose(r,r.acquired['6A']&&late?'late':boss)},
    policies:{[lane]:opts.wait?'clear':'ready'},
    reward:r=>r.node.id==='3B'?n:r.node.id==='6A'&&late&&r.loot.includes(late)?late:0,
    later:r=>{
      if(n&&sell)melt(r,r.acquired['3B']);
      for(const id of off)melt(r,+id);
      for(let j=0;j<x;j++){if(j)assert(r.reroll(red));blood(r)}
      if(after)after(r);
      r.log.wallet=r.gold;
      spend(r);
    }};
  return o;
}
function sample(o,cross=false){
  const ends=plans.map((times,i)=>{
    const clocks={...o.clocks};
    if(cross)clocks['8A']=plans[(i*23+5)%64];
    return end(trial({...o,times,clocks}));
  });
  return [ends.filter(s=>s==='zero'||s==='win').length,ends.filter(s=>s==='zero').length];
}
function summary(o){
  const r=trial(o),shop=r.log['5A']||r.log['6C'];
  return [end(r),shop?.hp,shop?.after,shop?.left,r.item(2).hit,...brief(r).slice(2).map(b=>b.slice(1,4))];
}
function baseline(){
  const out=[];
  for(const n of [0,13,16,12]){
    const methods=n?['store','cash','use','keep']:['cash'];
    if(n===12)methods.push('bottom','ghost','old');
    for(const how of methods){
      const o=original(n,how);out.push([n,how,sample(o),summary(o)]);
    }
  }
  for(const p of [{tip:true},{forge:true}])for(const n of [0,16]){
    const o=original(n,'cash',p);out.push([n,p,sample(o),summary(o)]);
  }
  return out;
}
if(require.main===module)console.log(JSON.stringify(baseline()));
module.exports={...I,normal,elite,offered,triplet,groups,original,decision,sample,summary,baseline};
