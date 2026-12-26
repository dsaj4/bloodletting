'use strict';
const assert=require('node:assert/strict');
const {variant}=require('./variants.cjs');
const enemies=['left','right','rush','elite','boss'];
const policies=['refresh','fixed','layers'];
const round=x=>+x.toFixed(6);
function arrangement(B,top){
  assert.ok(['shield','blade'].includes(top));
  // Keep the original inventory order. In both layouts there is a 4 L top cup and 12 L bottom furnace.
  return B.loadout(0,0,top==='shield'?[[1,4,1],[5,2,1],[2,3,5]]:[[1,3,5],[5,2,1],[2,4,1]]);
}
function finish(B,g,top,first,period=30,phase=0){
  const ids=top==='shield'?[3,1]:[1,2];
  for(let i=phase||period;i<=65*B.HZ&&!g.done;i+=period){
    g.advance(i/B.HZ);
    if(g.done)break;
    for(const id of ids){
      if(id===ids[0]&&g.t<first-1e-8)continue;
      if(B.full(g.me.byId[id])){assert.ok(g.click(id));break}
    }
  }
  assert.ok(g.done);
  return g;
}
function duel(B,type='boss',top='shield',first=2,period=30,phase=0) {
  // Counterfactual only. Keep HP, cap, AI, board and cards. Change the enemy rate and pulse only.
  const foe=B.enemy(type==='steady'?'elite':type);
  if(type==='steady')foe.heart=0;
  return finish(B,B.fight(arrangement(B,top),foe),top,first,period,phase);
}
function info(g){
  return {hp:round(g.me.hp),t:round(g.t),block:round(g.me.ledger.absorbed),
    presses:g.inputs.length,win:g.win};
}
function rearrange(r,spec){
  for(const p of r.hero.items)assert.ok(r.move({...p,x:0,y:0}));
  for(const p of spec.items)assert.ok(r.move({...r.item(p.uid),x:p.x,y:p.y}));
}
function originalKitRun(B,first=7,top='shield'){
  const r=new B.Run(8);
  for(const node of ['1A','2B','3C','4B','5B','6C','7A','8A']){
    assert.ok(r.enter(node));
    if(r.stage!=='prep'){
      if(r.stage==='rest'&&r.hero.hp<60-1e-6)assert.ok(r.rest());
      else assert.ok(r.leave());
      continue;
    }
    const cup=node==='8A'?top:'blade';
    rearrange(r,arrangement(B,cup));
    assert.ok(r.start());
    finish(B,r.game,cup,node==='8A'?first:2);
    assert.ok(r.settle());r.after();
    if(r.stage==='loot')assert.ok(r.reward(0));
  }
  assert.equal(r.stage,'end');return r;
}
function fourthHammer(B,row,rest,bossRow=1){
  const r=new B.Run(8);
  assert.ok(r.enter('1A')&&r.start());
  for(const [t,id] of [[6,3],[10,2],[10.25,1],[10.5,3],[12.25,1]])assert.ok(r.game.advance(t).click(id));
  r.game.advance(30);
  assert.ok(r.settle()&&r.report.win);r.after();
  assert.ok(r.reward(5)&&r.enter('2B')&&r.leave()&&r.enter('3C')&&r.rest());
  assert.ok(r.enter('4B')&&r.replace(1,1)&&r.confirm()&&r.leave());
  let before,start;
  for(const [node,y] of [['5B',row],['8A',bossRow]]){
    assert.ok(r.enter(node));
    rearrange(r,B.loadout(0,1,[[1,6,1],[5,4,1],[2,7,1],[5,1,y]]));
    start=r.hero.hp;
    assert.ok(r.start());
    const g=r.game;
    for(let i=1;!g.done&&i<=260;i++){
      g.advance(i/4);
      const ready=g.me.groups.find(B.full);
      if(ready&&!g.done)assert.ok(g.click(ready.id));
    }
    assert.ok(r.settle()&&r.report.win);r.after();
    if(node==='5B'){
      assert.ok(r.reward(0)&&r.enter('6C')&&r.leave()&&r.enter('7A'));
      before=r.hero.hp;
      const choices={rest:()=>r.rest(),max:()=>r.improve(0),main:()=>r.refine(2,'hit'),
        shield:()=>r.refine(3,'shield'),spare:()=>r.refine(4,'hit'),pass:()=>r.leave()};
      assert.ok(choices[rest]());
    }
  }
  assert.equal(r.stage,'end');
  return {before:round(before),start:round(start),max:r.hero.max,...info(r.game)};
}
function water(B,g,litres){
  g.me.pool+=litres;g.me.ledger.injected+=litres;B.refresh(g.me);
}
function pump(B,initial=0,sigils=1,count=1){
  const items=[[14,3,5],...[[15,1,5],[15,5,5]].slice(0,sigils)];
  const g=B.fight({...B.loadout(0,0,items),hp:35},B.enemy('boss'));
  water(B,g,initial);
  for(let i=1;i<=count;i++)assert.ok(g.advance(3*i).click(1));
  return g;
}
function fang(B,sigil=true){
  const items=[[8,1,1],[5,2,1],[8,4,1],...(sigil?[[15,1,5]]:[])];
  const g=B.fight({...B.loadout(0,0,items),hp:35},B.loadout(2,1,[]));
  for(const t of [8,11])assert.ok(g.advance(t).click(1));
  return g;
}
function slow(B) {
  const items=[[14,4,4],[15,1,4]];
  const g=B.fight(B.loadout(2,1,items),B.loadout(2,1,items,6));
  for(let i=1;!g.done&&i<=65*B.HZ;i++){
    g.advance(i/B.HZ);
    if(!g.done&&B.full(g.me.byId[1]))assert.ok(g.click(1));
  }
  return g;
}
function claw(B,t){
  const g=B.fight(B.loadout(0,0,[[1,3,5],[12,2,1],[5,4,2]]),B.enemy('boss'));
  assert.ok(g.advance(t).click(2));
  return g;
}
function self(g){return g.events.filter(e=>e.type==='fire'&&!e.side)}
function scan(B,type,top,period=30,phase=0){
  const lines=[];
  for(let i=8;i<=48;i++){
    const first=i/4;
    lines.push({first,...info(duel(B,type,top,first,period,phase))});
  }
  return lines;
}
if(require.main===module){
  for(const shield of policies) {
    const B=variant({shield});
    console.log('shield',shield);
    for(const enemy of enemies){
      const runs=scan(B,enemy,'shield'),best=Math.max(...runs.map(r=>r.hp));
      console.log(enemy,'2/7/8 s',...[0,20,24].map(i=>runs[i].hp),'peak',best,
        'first',runs.filter(r=>r.hp===best).map(r=>r.first).join(','));
    }
  }
  for(const row of [1,2])for(const key of ['rest','max','main','spare','shield','pass']){
    console.log('7A',row,key,...[1,2].map(y=>JSON.stringify(fourthHammer(variant(),row,key,y))));
  }
  for(const recovery of ['original','pool','strict']){
    const B=variant({recovery});
    console.log('heal',recovery,'pump',...[0,2,8].map(n=>self(pump(B,n))[0].healed),
      'fang',...self(fang(B)).map(x=>round(x.healed)),'slow',info(slow(B)));
  }
}
module.exports={enemies,policies,arrangement,finish,duel,info,originalKitRun,fourthHammer,
  water,pump,fang,slow,claw,self,scan,round};
