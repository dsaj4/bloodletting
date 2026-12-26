'use strict';
// T-048. Real Run transactions. No changes to the bottle, cash, opponents or health outside Run,
// except for the explicitly labelled T-047 opponent swap. The plan never reads future rewards.
const I=require('./choice-study.cjs'),R=require('./choice-rival.cjs');
const {B,assert,plans,standard,layout,round,count,roads,trial,brief,result,stat,melt,end,pay,varied}=I;
const lanes=['rush','dam','repeat'];
const goods={
  sell:{sell:true},
  store:{mount:'base'},
  use:{mount:'first'},
  perm:{sell:true,pierce:true},
  give:{sell:true,off:'1',blood:1,forge:true},
  carry:{off:'13',blood:2,forge:true,mount:'first'},
  park:{off:'13',blood:2,forge:true},
  stamp:{off:'13',blood:2,forge:true,pierce:true,sell:true},
  twice:{off:'13',blood:2,forge:true,pierce:true,mount:'first'},
  light:{off:'13',blood:1,forge:true},
  pack:{off:'13',blood:1,forge:true,mount:'first'},
  anchor:{off:'13',blood:1,forge:true,take:13},
  anchorOn:{off:'13',blood:1,forge:true,take:13,mount:'first'},
  dry:{off:'1',blood:1,forge:true,take:16,relic:true},
  dryOn:{off:'1',blood:1,forge:true,take:16,relic:true,mount:'first'},
  replacement:{sell:true,rebuy:true,off:'13',blood:2,forge:true,mount:'first'}
};
function position(r,kind,p){
  let grid=kind==='blade'?{1:[4,4],2:[2,4],3:[5,1]}:layout(kind,r);
  for(const uid of p.off||'')delete grid[uid];
  if(p.relic)grid[r.acquired['3B']]=p.wet?[3,5]:[1,5];
  return grid;
}
function trade(r,p){
  const trace=r.log.actions=[];
  const record=what=>trace.push([what,r.gold,round(r.hero.hp)]);
  function scrap(uid){
    const n=r.item(uid).n;
    melt(r,uid);record('melt '+uid+'#'+n);
  }
  record('in');
  if(p.sell)scrap(r.acquired.first);
  if(p.take&&!p.relic)scrap(r.acquired['3B']);
  for(const uid of p.off||'')scrap(+uid);
  for(let i=0;i<(p.blood||0);i++){
    if(i){
      const hp=i<=(p.red||0);
      assert(r.reroll(hp));record(hp?'refresh hp':'refresh gold');
    }
    const n=r.shelf[4];
    assert(r.buy(4));record('buy '+r.uid+'#'+n);
    assert.equal(B.cards[n].price,12);
    if(!i&&p.rebuy){assert.equal(n,9);r.acquired.first=r.uid}
    else scrap(r.uid);
  }
  if(p.pierce){pay(r,'pierce');record('pierce')}
  while(r.can(6)&&(!p.cap||r.item(2).hit<p.cap))pay(r,1);
  record('hit '+r.item(2).hit);
  r.log.carried=r.hero.items.map(q=>[q.uid,q.n]);
}
function setup(lane,plan,extra={}){
  assert(lanes.includes(lane));
  const p={...typeof plan==='string'?goods[plan]:plan,...extra};
  if(typeof plan==='string')assert(goods[plan],plan);
  const road=lane==='rush'?4:5,node=roads[road][5];
  assert(!p.mount||p.mount!=='first'||!p.sell||p.rebuy);
  return {seed:p.seed??4,road,first:9,now:p.start??1,
    kits:{'1A':p.open||'direct','3B':p.early||'first',
      [node]:r=>position(r,p.mount||'base',p),'8A':r=>position(r,p.boss||'base',p)},
    reward:r=>r.node.id==='3B'?(p.take==='any'?r.loot[0]:p.take||0):
      (p.chase&&r.loot.includes(9)?9:0),
    variants:lane==='repeat'?{'6B':R.swap}:{},hits:p.forge?['7A']:[],
    policies:{[node]:p.wait?'clear':'ready'},later:r=>trade(r,p)};
}
function many(o,cross=false){
  const rows=plans.map((_,i)=>end(varied(o,i,cross)));
  return {scores:stat(rows),end:count(rows)};
}
function example(o){
  const r=trial(o);
  return [end(r),...brief(r).slice(2).map(b=>b.slice(1,4))];
}
function overview(){
  const a={};
  for(const plan of ['sell','store','use','perm','give','carry','park','stamp','twice','light','pack','anchor','anchorOn','dry','dryOn','replacement']){
    const open=['sell','store','use','perm'].includes(plan)?'direct':'join';
    a[plan]=lanes.map(l=>many(setup(l,plan,{open})).end);
  }
  return a;
}
if(require.main===module)console.log(JSON.stringify(overview()));
module.exports={...I,lanes,goods,setup,many,example,trade,position};
