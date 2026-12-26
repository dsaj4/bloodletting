'use strict';
// T-047. The ONLY encounter change we use for the paired counterexample is to exchange two positions.
const I=require('./choice-study.cjs');
const {B,assert,trial,stat,matrix,pay,spend,plans,standard,brief,end,round,blood,melt,count,varied}=I;
function swap(q){
  assert.equal(q.type,'elite');
  const a=q.items[2],b=q.items[4];
  assert(a.n===1&&b.n===11);
  [a.x,b.x]=[b.x,a.x];[a.y,b.y]=[b.y,a.y];
  assert(q.items.every(it=>B.fits(it,q.items,B.bottles[q.bottle])));
}
const altObj=(side='6B')=>({variants:{[side]:swap}});
function combo(source){
  const sold=source==='blade'?1:source==='shield'?3:0;
  const kits={};
  if(sold)for(const id of ['3A','3B','5B','6B','8A']){
    kits[id]=structuredClone(I.slots.base);
    delete kits[id][sold];
  }
  return {kits,first:source==='fang'?8:0,now:r=>{
    if(sold)melt(r,sold);
    else if(source==='fang')melt(r,r.acquired.first);
    else {assert.equal(source,'blood');blood(r)}
    pay(r,1);pay(r,'pierce');
  }};
}
function recover(source){
  return {...combo(source),reward:r=>r.node.id==='3B'?r.loot[0]:0,later:r=>{
    melt(r,r.acquired['3B']);spend(r);
  },hits:['7A']};
}
function tip(use=true,sell=true){
  return {seed:4,first:9,now:1,kits:use?{'3B':'first'}:{},
    later:r=>{if(sell)melt(r,r.acquired.first);spend(r)}};
}
function policy(o,swapAt,road=7){
  return {road,later:'all',...o,...(swapAt?altObj(swapAt):{})};
}
function scan(){
  const codes={none:{now:0},hit:{now:1},two:{now:2},pierce:{now:'pierce'},
    ...Object.fromEntries(['blood','fang','blade','shield'].map(s=>[s,combo(s)])),
    join:{now:1,kits:{'6B':'join'}},wait:{now:1,policies:{'6B':'clear'}}};
  const late=Object.entries(codes).map(([name,o])=>[name,...[false,'6B'].map(s=>stat(matrix(policy(o,s,2))))]);
  delete codes.join;delete codes.wait;
  const early=Object.entries({...codes,wait:{now:2,policies:{'3B':'clear'}},
    bell:{now:2,first:4,kits:{'3B':'first'}},fangKit:{now:2,first:8,kits:{'3B':'first'}},
    shieldKit:{now:2,first:2,kits:{'3B':'first'}},recover:recover('blade'),
    recoverShield:recover('shield'),recoverBlood:recover('blood'),
    tip:tip(),keep:tip(true,false),stash:tip(false,true)
  }).map(([name,o])=>[name,...[false,'3B'].map(s=>{
    const opt=policy(o,s);
    const r=trial(opt);
    const summary=count(matrix(opt));
    if(['recover','tip'].includes(name)){
      const mixed=count(plans.map((_,i)=>end(varied(opt,i,true))));
      assert.deepEqual(mixed,{zero:64});
    }
    return [summary,brief(r).slice(1).map(a=>a[2])];
  })]);
  const logs=[false,'3B'].map(s=>{
    const r=trial(policy(recover('blade'),s));
    return [r.log,r.receipts.map(a=>[a.id,round(a.hp),a.gold])];
  });
  return {late,early,logs};
}
// All standard-bottle placements with a nonempty board, including partial storage.
// This is only a single fight under one tapping policy.
function positions(){
  const r=trial({road:7,now:2,...altObj('3B')});
  const board=r.battles[1].spec,box=B.bottles[board.bottle],pieces=board.items;
  const opts=pieces.map(p=>{
    const all=[{...p,x:0,y:0}];
    for(let rot=0;rot<=(p.uid===2?1:0);rot++)for(let x=1;x<=box.w;x++)for(let y=1;y<=box.h;y++){
      const a={...p,x,y,r:rot};if(B.fits(a,[],box))all.push(a)
    }
    return all;
  });
  const enemy=B.enemy('elite');swap(enemy);
  let count=0,won=0,best=Infinity,record=null;
  for(let b of opts[1])for(let a of opts[0]){
    if(a.x&&!B.fits(a,[b],box))continue;
    for(let c of opts[2]){
      if(!a.x&&!b.x&&!c.x||c.x&&!B.fits(c,[a,b],box))continue;
      const hero={...board,items:[a,b,c]};
      const f=B.practice.match(hero,enemy,standard,'ready');count++;
      if(f.win)won++;
      if(f.foe.hp<best){best=f.foe.hp;record=hero.items.map(p=>[p.x,p.y,p.r])}
    }
  }
  return {count,won,best:round(best),record};
}
if(require.main===module){
  const output=process.argv.includes('--layout')?positions():scan();
  console.log(JSON.stringify(output));
}
module.exports={swap,combo,tip,recover,policy,positions,scan};
