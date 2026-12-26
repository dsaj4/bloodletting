'use strict';
// T-042. Compare the real inventory paths separately from arithmetic counterfactuals for the pass button.
const assert=require('node:assert/strict');
const B=require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');
const {fight,setup,standard,plans}=require('./matrix.cjs');
const {paths}=require('../../../prototypes/first-playable/qa/routes.cjs');
const {visit,seeds}=require('./memory.cjs');
const round=n=>+n.toFixed(2);
function table(first,last) {
  const stats={menus:0,best:{},fixedRaises:0,autoImproves:0,anyBadPrice:0,allPricesSame:0};
  for(let i=first;i<=last;i++)for(let j=i+1;j<=last;j++)for(let k=j+1;k<=last;k++){
    const p=[i,j,k].map(n=>B.cards[n].price/2);
    const selected=Math.max(...p),old=Math.max(B.config.pass,selected);
    stats.menus++;
    stats.best[selected]=(stats.best[selected]||0)+1;
    stats.fixedRaises+=+(Math.max(7,selected)>old);
    stats.autoImproves+=+(old>B.config.pass);
    stats.anyBadPrice+=+(Math.min(...p)<B.config.pass);
    stats.allPricesSame+=+(new Set(p).size===1);
  }
  return stats;
}
function cashAt(seed,slot,when) {
  const r=new B.Run(seed);
  assert(r.enter('1A'));fight(r,setup('direct'));
  const n=r.loot[slot];
  assert(r.reward(n));
  const id=r.stash[0].uid;
  if(when==='map')assert(r.arrange()&&r.recycle(id)&&r.confirm());
  assert(r.enter('2A'));
  if(when==='shop')assert(r.recycle(id));
  return {shelf:r.shelf,random:r.random,hero:r.hero,gold:r.gold,uid:r.uid,stage:r.stage,
    open:r.open,path:r.path,quoted:B.cards[n].price/2};
}
function cashTests(){
  assert.equal(B.config.pass,5);
  let checks=0;
  for(const seed of seeds)for(const i of [0,1,2]){
    const now=cashAt(seed,i,'map'),later=cashAt(seed,i,'shop');
    assert.deepEqual(now,later);
    assert.equal(now.gold,12+now.quoted);
    checks++;
  }
  const book=new Map(B.cards.slice(1,13).map(c=>[c.name,c.price/2]));
  const target=seeds.slice(32).map(seed=>visit(seed,book,'two'));
  const cash=seeds.slice(32).map(seed=>visit(seed,book,'cash'));
  const unknown=seeds.slice(32).map(seed=>visit(seed,new Map(),'two'));
  return {ordinary:table(1,12),elite:table(8,17),checks,
    canBuy:[unknown,target,cash].map(list=>list.filter(t=>t.possible).length),
    moreIfMax:cash.filter((v,i)=>v.before>target[i].before).length};
}
const routes=paths.filter(path=>path[0]==='1A'&&path[1]==='2A');
function track(path,up,times=standard) {
  const r=new B.Run(24),log=[];
  for(const node of path) {
    assert(r.enter(node));
    if(r.stage==='prep') {
      fight(r,setup('direct','ready',times));
      const b=r.report;
      log.push({node,start:round(b.start),hp:round(b.left),t:round(b.t),win:+b.win,
        recover:round(b.left+b.restore)});
      if(!b.win)break;
      if(r.stage==='loot')assert(r.reward(0));
      if(r.stage==='bonus')assert(r.improve(0));
    }else if(node==='2A'){
      assert.equal(r.gold,17);
      if(up==='pierce')assert(r.refine(2,'pierce'));
      if(up==='twice')assert(r.refine(2,'hit')&&r.refine(2,'hit'));
      assert.equal(r.gold,up==='none'?17:5);
      assert(r.leave());
    }else if(r.stage==='rest'){
      if(!r.rest())assert(r.improve(0));
    }else if(r.stage==='temple')assert(r.improve(0));
    else{assert(['tide','blade','shop'].includes(r.stage));assert(r.leave());}
  }
  return {path:path.join('-'),log,success:+(log.at(-1).node==='8A'&&log.at(-1).win)};
}
function compare(times) {
  const group=routes.map(route=>['none','pierce','twice'].map(u=>track(route,u,times)));
  const results={},counts={};
  for(const [base,a,b] of group){
    for(const x of a.log.slice(1)){
      const y=b.log.find(e=>e.node===x.node);
      if(!y)continue;
      const prefix=a.path.split('-').slice(0,Number(x.node[0])).join('-');
      const prev=results[prefix];
      const row=[x,y];
      if(prev)assert.deepEqual(prev,row);
      results[prefix]=row;
    }
    const mask=''+base.success+a.success+b.success;
    counts[mask]=(counts[mask]||0)+1;
  }
  const summary={};
  for(const [x,y] of Object.values(results)) {
    const key=x.node+(x.start===y.start?'-same':'-different');
    const row=summary[key]??={pierce:0,twice:0,equal:0};
    row[x.hp>y.hp?'pierce':x.hp<y.hp?'twice':'equal']++;
  }
  return {count:routes.length,counts,summary,results,group};
}
function run(){
  const cash=cashTests();
  const tests=[standard,plans[40]].map(times=>{
    const {count,counts,summary,results,group}=compare(times);
    return {count,counts,summary,early:Object.entries(results).filter(([k])=>k.length===8),
      witnesses:[group.find(g=>g[0].path.includes('3B')),group.find(g=>!/[36]B/.test(g[0].path))]};
  });
  return {cash,tests};
}
// Follow-up: the two free one-cell pieces can be returned to storage before either is deployed.
function variants(node,up) {
  const r=new B.Run(24);
  assert(r.enter('1A'));fight(r,setup('direct'));
  assert(r.reward(0)&&r.enter('2A'));
  if(up==='pierce')assert(r.refine(2,'pierce'));
  else assert(r.refine(2,'hit')&&r.refine(2,'hit'));
  assert(r.leave()&&r.enter(node));
  for(const id of [1,3])assert(r.move({...r.item(id),x:0,y:0}));
  const boards={};
  for(let a=0;a<25;a++)for(let c=0;c<25;c++){
    if(a===c || [7,12].includes(a)||[7,12].includes(c))continue;
    const xy=i=>({x:1+Math.floor(i/5),y:1+i%5});
    assert(r.move({...r.item(1),...xy(a)})&&r.move({...r.item(3),...xy(c)}));
    const key=''+xy(a).x+xy(a).y+xy(c).x+xy(c).y;
    boards[key]=structuredClone(r.hero);
    r.undo();r.undo();
  }
  assert.equal(Object.keys(boards).length,506);
  return boards;
}
function encounter(spec,node,times){
  const f=B.fight(spec,B.enemy(B.nodes[node].type));
  for(const t of times){
    f.advance(t);
    if(f.done)break;
    const ready=f.me.groups.filter(B.full).sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if(ready.length)assert(f.click(ready[0].id));
    if(f.done)break;
  }
  assert(f.done);
  return {win:+f.win,hp:round(f.me.hp),time:round(f.t),blocked:round(f.foe.ledger.absorbed)};
}
function match(node){
  const a=variants(node,'pierce'),b=variants(node,'twice');
  const screens=[standard,plans[40]].map(times=>{
    const summary={pierce:0,twice:0,draw:0},wins={both:0,neither:0,pierce:0,twice:0},picks={};
    const only=[],survive=[];
    for(const id of Object.keys(a)){
      const x=encounter(a[id],node,times),y=encounter(b[id],node,times);
      const key=x.hp>y.hp?'pierce':x.hp<y.hp?'twice':'draw';
      const won=x.win===y.win?(x.win?'both':'neither'):x.win?'pierce':'twice';
      summary[key]++;wins[won]++;
      if(won==='pierce')only.push(id);
      if(y.win)survive.push(id);
      if(won==='pierce'||won==='twice')picks[won]??={id,x,y};
    }
    for(const pick of Object.values(picks)){
      const id=pick.id;
      pick.across64=[a,b].map(set=>plans.filter(p=>encounter(set[id],node,p).win).length);
    }
    const repair=only.map(id=>{
      const shield=survive.filter(j=>j.slice(0,2)===id.slice(0,2));
      const blade=survive.filter(j=>j.slice(2)===id.slice(2));
      return {id,shield:shield.length,blade:blade.length,total:blade.length+shield.length,
        example:shield[0]||blade[0]};
    });
    const first=repair[0]?.example;
    return {summary,wins,picks,fix:{any:repair.filter(x=>x.total).length,
      shield:repair.filter(x=>x.shield).length,blade:repair.filter(x=>x.blade).length,
      min:repair.length?Math.min(...repair.map(x=>x.total)):null,
      first:first?{id:first,example:encounter(b[first],node,times),
        across64:plans.filter(p=>encounter(b[first],node,p).win).length}:null}};
  });
  return screens;
}
if(require.main===module)console.log(JSON.stringify(process.argv[2]==='more'?{right:match('3A'),elite:match('3B')}:run()));
module.exports={run,table,cashTests,track,compare,routes,match,variants,encounter};
