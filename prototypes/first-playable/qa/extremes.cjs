// Real grid and routing only. The long-lived target is an explicitly non-playable test fixture.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const B=require('../src/cards.js');require('../src/engine.js');
const {loadout:kit}=B;
const tank=()=>kit(0,0,[],200);
const samples=[];
function run(name,me,foe=tank(),limit=90){
  const f=B.fight(me,foe);
  for(let tick=1;tick<=limit*120&&!f.done;tick++){
    f.advance(tick/120);
    for(const g of f.me.groups)if(!f.done&&B.full(g))f.click(g.id);
  }
  const a=f.me,l=a.ledger;
  assert.ok(Math.abs(l.heart+l.injected-a.pool-a.groups.reduce((v,g)=>v+g.v,0)-l.spill-l.spent-l.drain)<1e-6);
  samples.push({name,t:f.t,result:f.done?f.win?'胜':f.reason:'截窗',groups:a.groups.length,
    hp:a.hp,hit:f.foe.ledger.damage,heart:l.heart,injury:l.damage,overflow:l.overflow,
    heal:l.heal,spent:l.spent,pool:a.pool,ready:a.groups.map(g=>g.stat.used)});
  return f;
}
run('小杯',kit(0,0,[[1,3,5]]),tank(),20);
run('戒律小杯',kit(0,0,[[1,3,5],[16,5,5]]),tank(),20);
run('骨锤',kit(0,0,[[5,2,3]]),tank(),20);
run('嗜血骨锤',kit(0,0,[[5,2,3],[8,4,3]]),tank(),20);
const packed=kit(1,2,[1,2].flatMap(y=>[1,2,3].map(x=>[12,x,y])));
const spaced=kit(1,2,[1,3,5].flatMap(y=>[1,3].map(x=>[12,x,y])));
const all=run('细瓶六爪铺满',packed);assert.equal(all.me.groups.length,1);
const apart=run('细瓶六爪隔行',spaced);assert.equal(apart.me.groups.length,6);
const sustain=kit(2,1,[[15,1,4],[5,3,3],[8,2,3],[8,5,3],[14,3,1],[2,7,2]]);
const d=run('双獠牙圣徽血泵',sustain);assert.ok(d.done);
const long=run('同阵对超长靶',sustain,kit(0,0,[],940));assert.ok(long.done&&!long.win&&long.t>55);
assert.ok(long.events.filter(e=>e.t>=55&&!e.side&&e.type==='fire').every(e=>!e.healed));
run('同阵对巨坝',sustain,B.enemy('elite'));
run('细瓶对狂血客',kit(1,2,[[13,1,1],[12,3,1],[17,2,3]]),B.enemy('rush'));
console.table(samples.map(d=>Object.fromEntries(Object.entries(d).map(([k,v])=>[k,typeof v==='number'?Number(v.toFixed(2)):v]))));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(samples,null,2)+'\n');
