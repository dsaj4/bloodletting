'use strict';
const C=require('./amber-rhythm.cjs'),fs=require('node:fs'),path=require('node:path');
const {B,log,assert,round,score,prepare,paired,trip,menu,combine,carries,sell,shot,clocks,extra,dominant}=C;
const ids=[9477,8737,9765,16432];
function play(i,keep,n,key,shift=0){
  const duo=r=>!n?dominant(r):combine(r,[2,r.R,4]);
  const fixed=n?{...menu.six,boss:duo}:{shop:true,pay:6,boss:duo};
  const plans={
    fixed,free:{shop:true,boss:duo},one:{shop:true,boss:duo,pay:1},three:{shop:true,boss:duo,pay:3},
    wide:n?{shop:true,boss:r=>combine(r,[2,3,r.R,4]),pay:3}:{shop:true,boss:r=>combine(r,[2,3,4]),pay:3},
    buy:menu.reroll,dam:{boss:duo},gift:extra,first:{dam:duo,boss:duo}
  };
  const clock={...clocks(i),'8A':clocks(i+shift)['8A']};
  return trip(i,n,{...plans[key],keep,clock});
}
function trace(r){
  const b=r.report,v=score(r);
  const items=b.spec.items.filter(x=>x.x).sort((a,b)=>a.x-b.x).map(p=>p.n);
  return {win:v.win,left:v.left,end:v.end,node:b.node,start:v.start,block:v.block,heal:v.heal,gold:v.gold,items,
    dam:v.dom,turns:v.taps,time:v.time,shop:r.startShelf,bought:r.bought,trade:r.trades,
    after:r.gifts?((r.R||4)<r.uid?r.item(r.uid).n:0):undefined,
    level:b.spec.items.find(p=>p.n===5&&p.uid===2)?.hit||0,
    events:b.events.filter(e=>e.type==='fire').map(e=>[round(e.t),e.side,round(e.damage),e.shield,e.blocked,e.healed])};
}
function build(i){
  const r=prepare(i,{keep:8}),o={i,offer:r.offer,hp:round(r.hero.hp),max:r.hero.max,gold:r.gold,line:14+r.hero.extra,sets:{}};
  for(const k of [8,11]){
    o.sets[k]={};
    for(const n of [...o.offer,0]){
      const paths=o.sets[k][n]={};
      for(const how of ['fixed','free','one','three','wide','buy','dam','gift','first'])paths[how]=trace(play(i,k,n,how));
      const rep=play(i,k,n,'fixed');
      const f=B.fight(rep.report.spec,B.enemy('boss'));
      for(const t of rep.report.inputs){f.advance(t.t);assert(f.click(t.uid))}
      f.advance(60);assert.equal(round(f.me.hp),paths.fixed.left);
    }
    assert(o.sets[k][19-k].fixed.left>o.sets[k][k].fixed.left);
  }
  o.rhythm=Array.from({length:8},(_,shift)=>{
    const results=[[11,'fixed'],[8,'wide'],[8,'fixed']].map(([n,key])=>trace(play(i,8,n,key,shift)));
    return {gap:[12,18,24,30,36,48,60,72][(i+shift-1)%8],shift,results:results.map(t=>[t.left,t.events.filter(e=>!e[1])[1][0],t.end,t.block,t.heal])};
  }).sort((a,b)=>a.gap-b.gap);
  return o;
}
function save(){
  const pool=paired(),records=ids.map(i=>{assert(pool.includes(i));return build(i)});
  const [clean,market,late,dam]=records;
  assert.equal(clean.sets[8][11].fixed.left,64.3);
  assert.equal(clean.sets[8][11].free.gold,32);
  assert.equal(clean.sets[8][11].one.left,54.083);
  assert.equal(clean.sets[8][11].three.left,56);
  assert.equal(clean.sets[8][11].free.end,clean.sets[8][11].fixed.end);
  assert.equal(market.sets[8][8].buy.left,market.sets[8][11].fixed.left);
  assert(late.sets[8][8].wide.left>late.sets[8][11].fixed.left);
  assert(!dam.sets[8][11].first.win&&dam.sets[8][11].dam.win);
  const file=path.join(__dirname,'amber-data.js');
  const content="'use strict';\n// Rebuilt from the prototype by amber-cases.cjs --write\nconst AMBER="+JSON.stringify(records)+';\n';
  if(process.argv.includes('--write'))fs.writeFileSync(file,content);
  assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),content);
  log({ids,bytes:content.length,paths:ids.length*2*4*9,replays:ids.length*2*4,rhythms:ids.length*3*8});
}
if(require.main===module)save();
module.exports={...C,build,play,trace};
